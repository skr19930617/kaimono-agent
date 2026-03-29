"use client";

import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Checkbox from "@mui/material/Checkbox";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";

type ShoppingItem = {
  product_id: string;
  display_name: string;
  category: string;
  brand: string | null;
  raw_names: string[];
  current_stock: number;
  needed_quantity: number;
  estimated_price: number | null;
  avg_purchase_interval_days: number | null;
};

type ShoppingList = {
  days: number;
  items: ShoppingItem[];
  total_items: number;
  total_estimated_price: number;
};

export default function ShoppingListPage() {
  const [days, setDays] = useState(7);
  const [list, setList] = useState<ShoppingList | null>(null);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchList = async (d: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/shopping-list?days=${d}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setList(data);
      setChecked(new Set());
    } catch (e) {
      setError(e instanceof Error ? e.message : "取得に失敗しました");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchList(days);
  }, []);

  const toggleCheck = (id: string) => {
    setChecked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const grouped = list?.items.reduce(
    (acc, item) => {
      if (!acc[item.category]) acc[item.category] = [];
      acc[item.category].push(item);
      return acc;
    },
    {} as Record<string, ShoppingItem[]>,
  );

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography variant="h5" gutterBottom fontWeight="bold">
        買い物リスト
      </Typography>

      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2, mb: 3 }}>
        <FormControl size="small" sx={{ minWidth: 120 }}>
          <InputLabel>期間</InputLabel>
          <Select
            value={days}
            label="期間"
            onChange={(e) => setDays(Number(e.target.value))}
          >
            <MenuItem value={3}>3日分</MenuItem>
            <MenuItem value={5}>5日分</MenuItem>
            <MenuItem value={7}>7日分</MenuItem>
            <MenuItem value={10}>10日分</MenuItem>
            <MenuItem value={14}>14日分</MenuItem>
          </Select>
        </FormControl>
        <Button variant="contained" color="success" onClick={() => fetchList(days)}>
          リスト生成
        </Button>
        {list && (
          <Chip
            label={`${list.total_items} 品目 / 推定 ¥${list.total_estimated_price.toLocaleString()}`}
            variant="outlined"
          />
        )}
      </Box>

      {error && (
        <Typography color="error" sx={{ mb: 2 }}>
          エラー: {error}
        </Typography>
      )}

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
          <CircularProgress />
        </Box>
      )}

      {grouped && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {Object.entries(grouped)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([category, items]) => (
              <Card key={category} variant="outlined">
                <CardContent sx={{ pb: "8px !important" }}>
                  <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                    {category}
                    <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                      ({items.length}品目)
                    </Typography>
                  </Typography>
                  <Divider />
                  {items.map((item) => (
                    <Box
                      key={item.product_id}
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        py: 1,
                        opacity: checked.has(item.product_id) ? 0.5 : 1,
                        bgcolor: checked.has(item.product_id) ? "success.light" : "transparent",
                      }}
                    >
                      <Checkbox
                        checked={checked.has(item.product_id)}
                        onChange={() => toggleCheck(item.product_id)}
                        size="small"
                      />
                      <Box sx={{ flex: 1, minWidth: 0 }}>
                        <Typography
                          variant="body2"
                          fontWeight={500}
                          sx={{
                            textDecoration: checked.has(item.product_id) ? "line-through" : "none",
                          }}
                        >
                          {item.display_name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" noWrap>
                          {item.raw_names[0]}
                        </Typography>
                      </Box>
                      <Box sx={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <Typography variant="body2" fontFamily="monospace">
                          x{item.needed_quantity}
                        </Typography>
                        {item.estimated_price && (
                          <Typography variant="caption" color="text.secondary">
                            ~¥{item.estimated_price.toLocaleString()}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  ))}
                </CardContent>
              </Card>
            ))}
        </Box>
      )}

      {list && list.items.length === 0 && (
        <Typography color="text.secondary" sx={{ textAlign: "center", py: 4 }}>
          在庫が十分です。買い足す必要はありません。
        </Typography>
      )}
    </Box>
  );
}
