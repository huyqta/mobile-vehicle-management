"""Cài APK lên máy ảo rồi đi qua các phần dùng mã native: lưu trữ, ô chọn ngày, thông báo."""
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET
from pathlib import Path

PKG = "com.example.soxe"
OUT = Path("smoke")
OUT.mkdir(exist_ok=True)


def adb(*args, check=True):
    r = subprocess.run(["adb", *args], capture_output=True, text=True, errors="replace", timeout=180)
    if check and r.returncode:
        raise RuntimeError(f"adb {args}: {r.stdout}{r.stderr}")
    return r.stdout


def shot(name):
    png = subprocess.run(["adb", "exec-out", "screencap", "-p"], capture_output=True, timeout=60).stdout
    (OUT / f"{name}.png").write_bytes(png)


def nodes():
    adb("shell", "uiautomator", "dump", "/sdcard/ui.xml", check=False)
    try:
        return list(ET.fromstring(adb("shell", "cat", "/sdcard/ui.xml", check=False)).iter("node"))
    except ET.ParseError:
        return []


def find(label, timeout=20, cls=None):
    """Tìm phần tử có text/mô tả khớp chính xác; chờ tới khi xuất hiện."""
    end = time.time() + timeout
    while time.time() < end:
        for n in reversed(nodes()):
            if label in (n.get("text"), n.get("content-desc")) and (cls is None or cls in n.get("class", "")):
                return n
        time.sleep(1)
    raise AssertionError(f"Không thấy '{label}' trên màn hình")


def tap(label, **kw):
    x1, y1, x2, y2 = map(int, re.findall(r"\d+", find(label, **kw).get("bounds")))
    adb("shell", "input", "tap", str((x1 + x2) // 2), str((y1 + y2) // 2))
    time.sleep(1.5)


def type_in(label, text):
    tap(label, cls="EditText")
    adb("shell", "input", "text", text)
    time.sleep(0.5)


def launch():
    adb("shell", "am", "start", "-W", "-n", f"{PKG}/.MainActivity")


def scroll_to(label):
    for _ in range(6):
        try:
            return find(label, timeout=2)
        except AssertionError:
            adb("shell", "input", "swipe", "540", "1500", "540", "700", "300")
            time.sleep(1)
    raise AssertionError(f"Cuộn hết vẫn không thấy '{label}'")


def hide_keyboard():
    if "mInputShown=true" in adb("shell", "dumpsys", "input_method"):
        adb("shell", "input", "keyevent", "111")  # ESC: đóng bàn phím mà không quay lại màn trước
        time.sleep(1)


def main(apk):
    adb("install", "-r", apk)
    adb("logcat", "-c")
    launch()

    tap("Thêm xe", timeout=60)
    shot("1-form-xe")
    type_in("Tên xe", "Mazda")
    type_in("Số km khi bắt đầu theo dõi", "20000")
    hide_keyboard()
    scroll_to("Lưu xe")
    tap("Lưu xe")
    find("20.000 km")
    shot("2-tong-quan")

    # Ô chọn ngày native
    tap("Ghi đổ xăng")
    date = next(n for n in nodes() if (n.get("content-desc") or "").startswith("Ngày đổ"))
    tap(date.get("content-desc"))
    shot("3-chon-ngay")
    texts = [n.get("text") for n in nodes()]
    assert any(t and t.upper() == "OK" for t in texts), f"Không mở được lịch: {texts}"
    tap(next(t for t in texts if t and t.upper() == "OK"))
    adb("shell", "input", "keyevent", "4")
    time.sleep(1.5)

    # Nhắc nhở -> xin quyền -> đặt lịch với hệ thống
    tap("Thêm nhắc nhở")
    tap("Thay dầu máy")
    shot("4-nhac-nho")
    scroll_to("Lưu nhắc nhở")
    tap("Lưu nhắc nhở")
    time.sleep(2)
    shot("5-xin-quyen")
    tap("Allow")
    time.sleep(3)
    alarms = adb("shell", "dumpsys", "alarm")
    assert re.search(rf"(RTC|ELAPSED)\w*.*{re.escape(PKG)}|{re.escape(PKG)}.*NOTIFICATION", alarms), "Chưa có lịch thông báo nào trong hệ thống"

    # Tắt hẳn rồi mở lại: dữ liệu phải còn
    adb("shell", "am", "force-stop", PKG)
    launch()
    find("20.000 km", timeout=40)
    find("Thay dầu máy")
    shot("6-mo-lai")


if __name__ == "__main__":
    try:
        main(sys.argv[1])
        print("SMOKE OK")
    except Exception:
        shot("loi")
        print("\n".join(sorted({n.get("text") or n.get("content-desc") or "" for n in nodes()})))
        raise
    finally:
        log = adb("logcat", "-d", "-s", "ReactNativeJS:V", "AndroidRuntime:E", check=False)
        (OUT / "logcat.txt").write_text(log)
        print(log[-4000:])
