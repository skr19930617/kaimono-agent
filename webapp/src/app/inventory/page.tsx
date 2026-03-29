"use client";

import { useEffect, useState, useCallback } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import TextField from "@mui/material/TextField";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import FormControlLabel from "@mui/material/FormControlLabel";
import Checkbox from "@mui/material/Checkbox";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import Chip from "@mui/material/Chip";

type Product = {
  product_id: string;
  display_name: string;
  category: string;
  brand: string | null;
  purchase_count: number;
  avg_price: number | null;
  raw_names: string[];
};

type Inventory = Record<string, { product_id: string; quantity: number; updated_at: string }>;

export default function InventoryPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [inventory, setInventory] = useState<Inventory>({});
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [showStockOnly, setShowStockOnly] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/products").then((r) => {
        if (!r.ok) throw new Error("商品データの取得に失敗");
        return r.json();
      }),
      fetch("/api/inventory").then((r) => {
        if (!r.ok) throw new Error("在庫データの取得に失敗");
        return r.json();
      }),
    ])
      .then(([p, inv]) => {
        setProducts(p);
        setInventory(inv);
      })
      .catch((e) => setError(e.message));
  }, []);

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId, quantity }),
      });
      const updated = await res.json();
      setInventory(updated);
    },
    [],
  );

  const categories = [...new Set(products.map((p) => p.category))].sort();

  const filtered = products.filter((p) => {
    if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
    if (showStockOnly && !(inventory[p.product_id]?.quantity > 0)) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        p.display_name.toLowerCase().includes(q) ||
        p.raw_names.some((r) => r.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q))
      );
    }
    return true;
  });

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error">エラー: {error}</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography variant="h5" gutterBottom fontWeight="bold">
        在庫管理
      </Typography>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, alignItems: "center", mb: 3 }}>
        <TextField
          size="small"
          placeholder="商品を検索..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ minWidth: 200 }}
        />
        <FormControl size="small" sx={{ minWidth: 140 }}>
          <InputLabel>カテゴリ</InputLabel>
          <Select
            value={categoryFilter}
            label="カテゴリ"
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <MenuItem value="all">全カテゴリ</MenuItem>
            {categories.map((c) => (
              <MenuItem key={c} value={c}>{c}</MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControlLabel
          control={
            <Checkbox
              checked={showStockOnly}
              onChange={(e) => setShowStockOnly(e.target.checked)}
              size="small"
            />
          }
          label="在庫ありのみ"
        />
        <Chip label={`${filtered.length} 品目`} variant="outlined" size="small" />
      </Box>

      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>商品名</TableCell>
              <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>カテゴリ</TableCell>
              <TableCell align="center" sx={{ display: { xs: "none", md: "table-cell" } }}>購入回数</TableCell>
              <TableCell align="center" sx={{ width: 140 }}>在庫数</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filtered.map((p) => {
              const qty = inventory[p.product_id]?.quantity ?? 0;
              return (
                <TableRow key={p.product_id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {p.display_name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {p.brand && `${p.brand} `}
                      <Box component="span" sx={{ display: { sm: "none" } }}>
                        {p.category}
                      </Box>
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                    <Typography variant="caption" color="text.secondary">
                      {p.category}
                    </Typography>
                  </TableCell>
                  <TableCell align="center" sx={{ display: { xs: "none", md: "table-cell" } }}>
                    {p.purchase_count}
                  </TableCell>
                  <TableCell align="center">
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 0.5 }}>
                      <IconButton
                        size="small"
                        onClick={() => updateQuantity(p.product_id, Math.max(0, qty - 1))}
                      >
                        <RemoveIcon fontSize="small" />
                      </IconButton>
                      <Typography variant="body2" sx={{ minWidth: 24, textAlign: "center", fontFamily: "monospace" }}>
                        {qty}
                      </Typography>
                      <IconButton
                        size="small"
                        color="primary"
                        onClick={() => updateQuantity(p.product_id, qty + 1)}
                      >
                        <AddIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
