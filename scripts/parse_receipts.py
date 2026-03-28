#!/usr/bin/env python3
"""ライフネットスーパーの領収書PDFを解析し、構造化データ(JSON)を出力する。"""

import glob
import json
import math
import os
import re
import sys
from collections import defaultdict
from datetime import datetime

import pdfplumber

# ---------------------------------------------------------------------------
# Constants
# ---------------------------------------------------------------------------

DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")
OUTPUT_DIR = os.path.join(os.path.dirname(__file__), "..", "output")

KNOWN_BRANDS = [
    "スマイルライフ", "スターセレクト", "ライフフーズ",
    "カゴメ", "日清", "キンレイ", "亀田製菓", "カルビー",
    "グリコ", "ロッテ", "ニチレイ", "センタン", "丸大食品",
    "豊富牛乳", "いかるが", "永谷園", "クノール", "昭和",
    "味覚糖", "ヤマザキビスケット", "共立", "味の素",
    "キッコーマンソイフーズ", "伊藤園", "よつ葉乳業", "よつ葉",
    "クレハ", "ハウス", "ミツカン", "伯方塩業",
    "ヤマキ", "ハウス食品", "マ・マー", "パスコ",
    "キユーピー", "宝", "オハヨー", "やまざき",
    "おかめ納豆", "ファンタ",
    "ま・ま・ザ・パスタ",  # special case
]

# Category rules: ordered by priority (first match wins)
CATEGORY_RULES = [
    ("配達料", ["配達料"]),
    ("日用品", ["クレラップ", "トイレットペーパー", "ティッシュ", "洗剤", "ラップ",
              "マスク", "ごみ袋", "燃やすごみ", "資源ごみ"]),
    ("米・穀類", ["無洗米", "こしひかり", "あきたこまち", "米 ", "5kg",
               "コーンフレーク"]),
    ("卵", ["たまご", "卵", "玉子"]),
    ("乳製品", ["牛乳", "ヨーグルト", "チーズ", "バター", "生クリーム",
              "シュレッド", "ピルクル"]),
    ("豆腐・大豆製品", ["厚あげ", "絹厚あげ", "豆腐", "納豆", "油揚げ", "うすあげ",
                     "絹とうふ", "鍋とうふ", "だいず水煮", "がんも"]),
    ("肉類", ["豚肉", "鶏", "牛肉", "若どり", "手羽", "むね", "もも肉", "ささみ",
             "合挽", "挽肉", "ロース", "バラ", "ナゲット", "肩ロース", "こま切れ",
             "もち豚"]),
    ("魚介類", ["鮭", "さば", "ぶり", "しらす", "たら", "えび", "いか", "かつお",
              "切身", "サラダえび", "銀鮭", "いわし", "シーチキン", "かにかま"]),
    ("冷凍食品", ["冷凍えび", "冷凍", "いかミックス", "エビピラフ", "フライドポテト",
                "シューストリング", "ライフフーズ", "揚げ茄子乱切り", "チキンライス",
                "餃子", "デミグラスハンバーグ", "オムライス"]),
    ("野菜", ["にんじん", "玉ねぎ", "大根", "ねぎ", "キャベツ", "ほうれん草", "小松菜",
             "ブロッコリー", "チンゲン菜", "レタス", "サニーレタス", "なす", "きゅうり",
             "トマト", "オクラ", "しめじ", "えのき", "まいたけ", "きく菜",
             "アスパラ", "南瓜", "かぼちゃ", "さといも", "さつまいも", "じゃがいも",
             "はくさい", "白菜", "男しゃく", "メークイン", "インカのめざめ",
             "さらさらゴールド", "きたかむい", "ピーマン", "パプリカ", "しいたけ",
             "みず菜", "にら", "れんこん", "スナップえんどう", "モロヘイヤ",
             "サラダ"]),
    ("果物", ["りんご", "いちご", "バナナ", "みかん", "ぶどう", "レモン"]),
    ("パン", ["超熟", "食パン", "ロイヤルブレッド"]),
    ("麺類", ["パスタ", "うどん", "そば", "まぜそば", "ペペロンチーニ", "ボロネーゼ",
             "スパゲッティ", "ペスカトーレ", "スパ王"]),
    ("インスタント・レトルト", ["カップスープ", "コーンクリームスープ", "あわせだし",
                          "コンソメ", "生みそタイプ", "あさげ", "天下一品",
                          "シチュー", "カレー", "ポタージュ", "おうちスープ",
                          "パエリア"]),
    ("調味料", ["片栗粉", "あおさ粉", "みそ", "味噌", "マヨネーズ", "ドレッシング",
              "ソース", "醤油", "しょうゆ", "塩", "コショー", "酢", "米酢", "料理酒",
              "しょうが", "ごま油", "油", "ケチャップ", "ウスターソース",
              "お好み焼粉", "ホットケーキミックス", "ベーキング", "かつおパック",
              "すき焼き麩", "こんにゃく", "糸こんにゃく", "板こんにゃく",
              "味ぽん", "ポッカレモン", "すりごま", "パン粉", "角砂糖",
              "豆板醤", "甜麺醤", "アジシオ", "はちみつ", "わかめ",
              "カットわかめ", "うすくち", "こいくち", "酒粕"]),
    ("飲料", ["麦茶", "むぎ茶", "烏龍茶", "コーヒー", "ジュース", "ファンタ", "豆乳",
             "100%果汁", "オロナミンC", "ポカリスエット", "ティーバッグ"]),
    ("お菓子", ["ポテトチップス", "じゃがりこ", "柿の種", "せんべい", "クッキー",
              "ビスケット", "おさつどきっ", "たいやき", "プリン", "串だんご",
              "バタービスケット", "アイス", "パピコ", "シュガーコーン",
              "コアラのマーチ", "クッピーラムネ", "ポイフル", "パインアメ"]),
    ("加工食品", ["ひら天", "ちくわ", "さけ茶づけ", "茶づけ", "ハム", "ソーセージ",
               "ウインナー", "京都の焼"]),
]


# ---------------------------------------------------------------------------
# PDF Parsing
# ---------------------------------------------------------------------------

def parse_header(text: str) -> dict:
    """Extract order header info from the full-page text."""
    header = {}

    m = re.search(r"注文番号:\s*(\d+)", text)
    if m:
        header["order_id"] = m.group(1)

    m = re.search(r"取引年月日:\s*(\d+)年(\d+)月(\d+)日", text)
    if m:
        header["date"] = f"{m.group(1)}-{int(m.group(2)):02d}-{int(m.group(3)):02d}"

    m = re.search(r"担当店舗:\s*(.+?)(?:\n|075)", text)
    if m:
        header["store"] = m.group(1).strip()

    m = re.search(r"小計:\s*¥([\d,]+)", text)
    if m:
        header["subtotal"] = int(m.group(1).replace(",", ""))

    # discount
    m = re.search(r"値引き:\s*.*?-¥([\d,]+)", text)
    if m:
        header["discount"] = int(m.group(1).replace(",", ""))
    else:
        header["discount"] = 0

    m = re.search(r"合計:\s*¥([\d,]+)", text)
    if m:
        header["total"] = int(m.group(1).replace(",", ""))

    m = re.search(r"支払い方法:\s*(.+?)(?:\s|$)", text)
    if m:
        header["payment_method"] = m.group(1).strip()

    return header


def parse_table_rows(tables: list) -> list:
    """Extract item rows from pdfplumber tables, skipping header row."""
    rows = []
    for table in tables:
        for row in table:
            if not row or row[0] == "商品名":
                continue
            name = (row[0] or "").strip()
            qty = (row[1] or "").strip() if len(row) > 1 else ""
            price = (row[2] or "").strip() if len(row) > 2 else ""
            if name:
                rows.append((name, qty, price))
    return rows


def parse_pdf(pdf_path: str) -> dict:
    """Parse a single receipt PDF into raw order + items."""
    with pdfplumber.open(pdf_path) as pdf:
        all_text = ""
        all_tables = []
        for page in pdf.pages:
            text = page.extract_text() or ""
            all_text += text + "\n"
            tables = page.extract_tables()
            all_tables.extend(tables)

    header = parse_header(all_text)
    header["source_file"] = os.path.basename(pdf_path)

    raw_rows = parse_table_rows(all_tables)

    items = []
    delivery_fee = 0
    bundle_parent_idx = None

    for i, (name, qty_str, price_str) in enumerate(raw_rows):
        item = {
            "raw_name": name,
            "quantity": None,
            "total_price": None,
            "item_type": "product",
        }

        # Parse quantity
        if qty_str and qty_str != "-":
            try:
                item["quantity"] = int(qty_str)
            except ValueError:
                item["quantity"] = 1

        # Parse price
        if price_str and price_str != "-":
            cleaned = price_str.replace("¥", "").replace(",", "")
            try:
                item["total_price"] = int(cleaned)
            except ValueError:
                pass

        # Detect item type
        if name.startswith("配達料"):
            item["item_type"] = "delivery_fee"
            delivery_fee = item["total_price"] or 0
        elif name.startswith("よりどり割"):
            item["item_type"] = "bundle_discount"
            bundle_parent_idx = len(items)
        elif name.startswith("■"):
            item["item_type"] = "bundle_child"
            item["raw_name"] = name.lstrip("■").strip()
            if bundle_parent_idx is not None:
                item["bundle_parent_idx"] = bundle_parent_idx
        else:
            bundle_parent_idx = None  # reset after non-bundle row

        items.append(item)

    header["delivery_fee"] = delivery_fee
    header["item_count"] = sum(1 for it in items if it["item_type"] == "product")

    return {"header": header, "items": items}


# ---------------------------------------------------------------------------
# Product Name Normalization
# ---------------------------------------------------------------------------

def normalize_product_name(raw_name: str) -> dict:
    """Parse a raw product name into structured fields."""
    result = {
        "raw_name": raw_name,
        "product_name": raw_name,
        "brand": None,
        "origin": None,
        "weight_or_size": None,
        "tax_rate": None,
    }

    name = raw_name

    # 1. Extract tax rate
    m = re.search(r"\s*\[(外税|内税)(\d+)%\]\s*$", name)
    if m:
        result["tax_rate"] = f"{m.group(1)}{m.group(2)}%"
        name = name[: m.start()]

    # 2. Extract origin prefix
    # Pattern: [県名産] or [県名]
    m = re.match(r"^\[([^\]]+)\]", name)
    if m:
        result["origin"] = m.group(1)
        name = name[m.end():]

    # Pattern: XX産他 or XX産 at start
    if not result["origin"]:
        m = re.match(r"^([\w・]+(?:産他?|産))\s+", name)
        if m:
            origin_candidate = m.group(1)
            # Only treat as origin if it looks like a place name
            if re.search(r"(県|道|府|国内|産|チリ|アメリカ|スペイン|フィリピン|メキシコ|ニュージーランド|青森|長崎|高知|岐阜|静岡|福岡|愛知|秋田|茨城|鹿児島|北海道|徳島)", origin_candidate):
                result["origin"] = origin_candidate
                name = name[m.end():]

    # 3. Extract brand
    name_stripped = name.strip()
    for brand in sorted(KNOWN_BRANDS, key=len, reverse=True):
        if name_stripped.startswith(brand):
            result["brand"] = brand
            name_stripped = name_stripped[len(brand):].strip()
            break

    # 4. Extract weight/size info
    # Pattern: various weight/size suffixes
    weight_patterns = [
        r"(\d+(?:\.\d+)?(?:g|kg|ml|l|L)(?:\s*×\s*\d+)?)",
        r"(\d+cm×\d+m)",
        r"(\d+m×\d+ロール)",
        r"(\d+(?:袋|本|株|切|枚|コ|食)入)",
        r"(\d+パック)",
    ]
    for wp in weight_patterns:
        m = re.search(wp, name_stripped)
        if m and not result["weight_or_size"]:
            result["weight_or_size"] = m.group(1)

    # 5. Remove unit price info like (100g当たり128円)
    name_stripped = re.sub(r"\(100g当たり\d+円\)", "", name_stripped)

    # Clean up product name
    name_stripped = name_stripped.strip()
    result["product_name"] = name_stripped

    return result


def make_canonical_key(parsed: dict) -> str:
    """Create a canonical key for product deduplication.

    Origin is ignored for grouping (e.g., 長崎産にんじん == 徳島産にんじん).
    """
    parts = []
    if parsed["brand"]:
        parts.append(parsed["brand"])
    parts.append(parsed["product_name"])

    key = " ".join(parts)
    # Remove weight variations for grouping
    # But keep it if it's clearly a different product size (e.g., 5kg rice)
    key = key.strip()
    return key


# ---------------------------------------------------------------------------
# Categorization
# ---------------------------------------------------------------------------

def categorize(raw_name: str) -> str:
    """Categorize a product by keyword matching."""
    for category, keywords in CATEGORY_RULES:
        for kw in keywords:
            if kw in raw_name:
                return category
    return "その他"


# ---------------------------------------------------------------------------
# Product Master Builder
# ---------------------------------------------------------------------------

def build_product_master(all_items: list) -> list:
    """Aggregate items into a product master with statistics."""
    products = defaultdict(lambda: {
        "raw_names": set(),
        "dates": [],
        "prices": [],
        "quantities": [],
        "brand": None,
        "category": None,
        "display_name": None,
        "weight_or_size": None,
    })

    for item in all_items:
        if item["item_type"] != "product":
            continue

        key = item["canonical_key"]
        p = products[key]
        p["raw_names"].add(item["raw_name"])
        p["dates"].append(item["date"])
        if item["total_price"] is not None:
            p["prices"].append(item["total_price"])
        if item["quantity"] is not None:
            p["quantities"].append(item["quantity"])
        if not p["brand"]:
            p["brand"] = item.get("brand")
        if not p["category"]:
            p["category"] = item.get("category")
        if not p["display_name"]:
            p["display_name"] = item.get("product_name", key)
        if not p["weight_or_size"]:
            p["weight_or_size"] = item.get("weight_or_size")

    master = []
    for key, p in sorted(products.items()):
        dates = sorted(set(p["dates"]))
        purchase_count = len(dates)
        total_qty = sum(p["quantities"]) if p["quantities"] else purchase_count

        # Calculate average purchase interval
        avg_interval = None
        if len(dates) >= 2:
            date_objs = [datetime.strptime(d, "%Y-%m-%d") for d in dates]
            intervals = [(date_objs[i + 1] - date_objs[i]).days for i in range(len(date_objs) - 1)]
            intervals = [iv for iv in intervals if iv > 0]
            if intervals:
                avg_interval = round(sum(intervals) / len(intervals), 1)

        master.append({
            "product_id": key,
            "display_name": p["display_name"],
            "brand": p["brand"],
            "category": p["category"],
            "typical_weight": p["weight_or_size"],
            "raw_names": sorted(p["raw_names"]),
            "purchase_count": purchase_count,
            "total_quantity": total_qty,
            "first_purchased": dates[0] if dates else None,
            "last_purchased": dates[-1] if dates else None,
            "avg_price": round(sum(p["prices"]) / len(p["prices"])) if p["prices"] else None,
            "min_price": min(p["prices"]) if p["prices"] else None,
            "max_price": max(p["prices"]) if p["prices"] else None,
            "avg_purchase_interval_days": avg_interval,
        })

    # Sort by purchase count (most bought first)
    master.sort(key=lambda x: x["purchase_count"], reverse=True)
    return master


# ---------------------------------------------------------------------------
# Main Pipeline
# ---------------------------------------------------------------------------

def process_all():
    """Process all PDFs and output structured JSON."""
    pdf_files = sorted(glob.glob(os.path.join(DATA_DIR, "*.pdf")))
    print(f"Found {len(pdf_files)} PDF files")

    all_orders = []
    all_items = []
    errors = []
    seen_order_ids = {}

    for pdf_path in pdf_files:
        filename = os.path.basename(pdf_path)
        try:
            result = parse_pdf(pdf_path)
            header = result["header"]
            order_id = header.get("order_id", filename)

            # Deduplicate by order_id (handle "(1).pdf" duplicates)
            if order_id in seen_order_ids:
                print(f"  SKIP duplicate: {filename} (same order_id as {seen_order_ids[order_id]})")
                continue
            seen_order_ids[order_id] = filename

            all_orders.append(header)

            # Process items
            for item in result["items"]:
                parsed = normalize_product_name(item["raw_name"])
                item.update({
                    "order_id": order_id,
                    "date": header.get("date"),
                    "product_name": parsed["product_name"],
                    "brand": parsed["brand"],
                    "origin": parsed["origin"],
                    "weight_or_size": parsed["weight_or_size"],
                    "tax_rate": parsed["tax_rate"],
                    "category": categorize(item["raw_name"]),
                    "canonical_key": make_canonical_key(parsed),
                })
                all_items.append(item)

            print(f"  OK: {filename} -> {header.get('date')} / {header.get('item_count')} items / ¥{header.get('total', '?')}")

        except Exception as e:
            errors.append({"file": filename, "error": str(e)})
            print(f"  ERROR: {filename} -> {e}")

    # Build product master
    product_master = build_product_master(all_items)

    # Clean items for JSON output (remove internal fields)
    items_output = []
    for item in all_items:
        out = {k: v for k, v in item.items() if k not in ("bundle_parent_idx",)}
        items_output.append(out)

    # Write outputs
    os.makedirs(OUTPUT_DIR, exist_ok=True)

    with open(os.path.join(OUTPUT_DIR, "orders.json"), "w", encoding="utf-8") as f:
        json.dump(all_orders, f, ensure_ascii=False, indent=2)

    with open(os.path.join(OUTPUT_DIR, "items.json"), "w", encoding="utf-8") as f:
        json.dump(items_output, f, ensure_ascii=False, indent=2)

    with open(os.path.join(OUTPUT_DIR, "product_master.json"), "w", encoding="utf-8") as f:
        json.dump(product_master, f, ensure_ascii=False, indent=2)

    # Summary
    print(f"\n{'='*60}")
    print(f"Orders:   {len(all_orders)}")
    print(f"Items:    {len(items_output)}")
    print(f"Products: {len(product_master)} (unique)")
    print(f"Errors:   {len(errors)}")

    if errors:
        print("\nErrors:")
        for e in errors:
            print(f"  {e['file']}: {e['error']}")

    # Category distribution
    cat_counts = defaultdict(int)
    for item in items_output:
        if item["item_type"] == "product":
            cat_counts[item["category"]] += 1
    print(f"\nCategory distribution:")
    for cat, count in sorted(cat_counts.items(), key=lambda x: -x[1]):
        print(f"  {cat}: {count}")

    # Top 10 most purchased products
    print(f"\nTop 10 most purchased:")
    for p in product_master[:10]:
        print(f"  {p['purchase_count']}x {p['display_name']} ({p['category']})")

    print(f"\nOutput written to: {OUTPUT_DIR}/")


if __name__ == "__main__":
    process_all()
