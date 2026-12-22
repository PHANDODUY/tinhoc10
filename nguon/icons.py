"""Bộ hình nét của trang, lấy từ Lucide (giấy phép ISC, https://lucide.dev). Mỗi hình là phần bên trong một <svg viewBox="0 0 24 24">."""
import json, pathlib
ICONS = json.loads((pathlib.Path(__file__).parent / "hinh-net.json").read_text("utf8"))
