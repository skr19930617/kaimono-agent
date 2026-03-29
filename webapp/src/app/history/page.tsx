"use client";

import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import Tab from "@mui/material/Tab";
import Tabs from "@mui/material/Tabs";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";

type Order = {
  order_id: string;
  date: string;
  total: number;
  discount: number;
  delivery_fee: number;
  item_count: number;
};

type Product = {
  product_id: string;
  display_name: string;
  category: string;
  purchase_count: number;
  avg_price: number | null;
  avg_purchase_interval_days: number | null;
  first_purchased: string | null;
  last_purchased: string | null;
  raw_names: string[];
};

export default function HistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [tab, setTab] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/products")
      .then((r) => {
        if (!r.ok) throw new Error("商品データの取得に失敗");
        return r.json();
      })
      .then(setProducts)
      .catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => {
        if (!r.ok) throw new Error("注文データの取得に失敗");
        return r.json();
      })
      .then((o) => setOrders(o.sort((a: Order, b: Order) => b.date.localeCompare(a.date))))
      .catch((e) => setError(e.message));
  }, []);

  const totalSpent = orders.reduce((s, o) => s + o.total, 0);
  const avgPerOrder = orders.length ? Math.round(totalSpent / orders.length) : 0;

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
        購入履歴
      </Typography>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                総注文数
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {orders.length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                総支出
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                ¥{totalSpent.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                平均注文額
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                ¥{avgPerOrder.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Tabs value={tab} onChange={(_e, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="注文一覧" />
        <Tab label="商品別頻度" />
      </Tabs>

      {tab === 0 && (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>日付</TableCell>
                <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>注文番号</TableCell>
                <TableCell align="center">品目数</TableCell>
                <TableCell align="right">合計</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {orders.map((o) => (
                <TableRow key={o.order_id} hover>
                  <TableCell>{o.date}</TableCell>
                  <TableCell
                    sx={{
                      display: { xs: "none", sm: "table-cell" },
                      fontFamily: "monospace",
                      fontSize: "0.75rem",
                      color: "text.secondary",
                    }}
                  >
                    {o.order_id}
                  </TableCell>
                  <TableCell align="center">{o.item_count}</TableCell>
                  <TableCell align="right">¥{o.total.toLocaleString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {tab === 1 && (
        <TableContainer component={Paper} variant="outlined">
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>商品名</TableCell>
                <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>カテゴリ</TableCell>
                <TableCell align="center">回数</TableCell>
                <TableCell align="right" sx={{ display: { xs: "none", sm: "table-cell" } }}>平均価格</TableCell>
                <TableCell align="right" sx={{ display: { xs: "none", md: "table-cell" } }}>購入間隔</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {products.map((p) => (
                <TableRow key={p.product_id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight={500}>
                      {p.display_name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ display: { sm: "none" } }}>
                      {p.category}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ display: { xs: "none", sm: "table-cell" } }}>
                    <Typography variant="caption" color="text.secondary">
                      {p.category}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">{p.purchase_count}</TableCell>
                  <TableCell align="right" sx={{ display: { xs: "none", sm: "table-cell" } }}>
                    {p.avg_price ? `¥${p.avg_price.toLocaleString()}` : "-"}
                  </TableCell>
                  <TableCell align="right" sx={{ display: { xs: "none", md: "table-cell" } }}>
                    {p.avg_purchase_interval_days ? `${p.avg_purchase_interval_days}日` : "-"}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}
