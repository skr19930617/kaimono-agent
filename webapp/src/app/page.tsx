"use client";

import { useEffect, useState } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { BarChart } from "@mui/x-charts/BarChart";
import { PieChart } from "@mui/x-charts/PieChart";
import { LineChart } from "@mui/x-charts/LineChart";

type CategoryStat = {
  category: string;
  totalQuantity: number;
  totalAmount: number;
  purchaseCount: number;
  productCount: number;
};

type ProductStat = {
  productId: string;
  displayName: string;
  category: string;
  purchaseCount: number;
  totalQuantity: number;
  avgPrice: number | null;
  avgIntervalDays: number | null;
};

type MonthlyTrend = {
  month: string;
  categories: Record<string, { amount: number; quantity: number }>;
};

type Stats = {
  categoryStats: CategoryStat[];
  productStats: ProductStat[];
  monthlyTrends: MonthlyTrend[];
};

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/stats")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(setStats)
      .catch((e) => setError(e.message ?? "データの取得に失敗しました"));
  }, []);

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography color="error">エラー: {error}</Typography>
      </Box>
    );
  }

  if (!stats) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography>読み込み中...</Typography>
      </Box>
    );
  }

  if (stats.categoryStats.length === 0) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h5" gutterBottom fontWeight="bold">
          ダッシュボード
        </Typography>
        <Typography color="text.secondary">データがありません</Typography>
      </Box>
    );
  }

  const totalProducts = stats.productStats.length;
  const totalCategories = stats.categoryStats.length;
  const totalSpent = stats.categoryStats.reduce((s, c) => s + c.totalAmount, 0);

  // Category drilldown: products in selected category
  const drilldownProducts = selectedCategory
    ? stats.productStats
        .filter((p) => p.category === selectedCategory)
        .sort((a, b) => b.totalQuantity - a.totalQuantity)
    : [];

  // Monthly trend data: top 5 categories by amount
  const top5Categories = stats.categoryStats.slice(0, 5).map((c) => c.category);
  const months = stats.monthlyTrends.map((t) => t.month);
  const trendSeries = top5Categories.map((cat) => ({
    data: stats.monthlyTrends.map((t) => t.categories[cat]?.amount ?? 0),
    label: cat,
  }));

  // Top 20 most purchased products
  const topProducts = stats.productStats.slice(0, 20);

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography variant="h5" gutterBottom fontWeight="bold">
        ダッシュボード
      </Typography>

      {/* KPI Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                登録商品数
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {totalProducts}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                カテゴリ数
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                {totalCategories}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 4 }}>
          <Card>
            <CardContent>
              <Typography color="text.secondary" variant="body2">
                総購入金額
              </Typography>
              <Typography variant="h4" fontWeight="bold">
                ¥{totalSpent.toLocaleString()}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Category Purchase Chart + Drilldown */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          {selectedCategory ? (
            <>
              <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                <IconButton onClick={() => setSelectedCategory(null)} size="small" sx={{ mr: 1 }}>
                  <ArrowBackIcon />
                </IconButton>
                <Typography variant="h6" fontWeight="bold">
                  {selectedCategory} の内訳
                </Typography>
              </Box>
              {drilldownProducts.length > 0 ? (
                <Box sx={{ width: "100%", overflowX: "auto" }}>
                  <BarChart
                    xAxis={[
                      {
                        data: drilldownProducts.slice(0, 15).map((p) => p.displayName),
                        scaleType: "band",
                        tickLabelStyle: { fontSize: 11, angle: -45, textAnchor: "end" },
                      },
                    ]}
                    series={[
                      {
                        data: drilldownProducts.slice(0, 15).map((p) => p.totalQuantity),
                        label: "購入数量",
                      },
                      {
                        data: drilldownProducts.slice(0, 15).map((p) => p.purchaseCount),
                        label: "購入回数",
                      },
                    ]}
                    height={350}
                    margin={{ bottom: 120 }}
                  />
                </Box>
              ) : (
                <Typography color="text.secondary">商品データがありません</Typography>
              )}
            </>
          ) : (
            <>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                カテゴリ別 購入金額（クリックで内訳表示）
              </Typography>
              <Box sx={{ width: "100%", overflowX: "auto" }}>
                <BarChart
                  xAxis={[
                    {
                      data: stats.categoryStats.map((c) => c.category),
                      scaleType: "band",
                      tickLabelStyle: { fontSize: 11, angle: -45, textAnchor: "end" },
                    },
                  ]}
                  series={[
                    {
                      data: stats.categoryStats.map((c) => c.totalAmount),
                      label: "購入金額 (円)",
                    },
                  ]}
                  height={350}
                  margin={{ bottom: 100 }}
                  onAxisClick={(_event, data) => {
                    if (data?.axisValue) {
                      setSelectedCategory(data.axisValue as string);
                    }
                  }}
                />
              </Box>
            </>
          )}
        </CardContent>
      </Card>

      {/* Monthly Trend */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" fontWeight="bold" gutterBottom>
            月別 購入金額推移（上位5カテゴリ）
          </Typography>
          {months.length > 0 ? (
            <Box sx={{ width: "100%", overflowX: "auto" }}>
              <LineChart
                xAxis={[
                  {
                    data: months.map((_m, i) => i),
                    scaleType: "point",
                    valueFormatter: (_v, context) => {
                      const idx = typeof _v === "number" ? _v : 0;
                      return months[idx] ?? "";
                    },
                  },
                ]}
                series={trendSeries}
                height={350}
              />
            </Box>
          ) : (
            <Typography color="text.secondary">月別データがありません</Typography>
          )}
        </CardContent>
      </Card>

      {/* Category Composition Pie Chart */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                カテゴリ別 購入金額構成
              </Typography>
              <PieChart
                series={[
                  {
                    data: stats.categoryStats.map((c, i) => ({
                      id: i,
                      value: c.totalAmount,
                      label: c.category,
                    })),
                    highlightScope: { fade: "global", highlight: "item" },
                  },
                ]}
                height={300}
              />
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight="bold" gutterBottom>
                購入頻度 Top 20
              </Typography>
              <TableContainer sx={{ maxHeight: 300 }}>
                <Table size="small" stickyHeader>
                  <TableHead>
                    <TableRow>
                      <TableCell>#</TableCell>
                      <TableCell>商品名</TableCell>
                      <TableCell>カテゴリ</TableCell>
                      <TableCell align="right">回数</TableCell>
                      <TableCell align="right">間隔(日)</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {topProducts.map((p, i) => (
                      <TableRow key={p.productId} hover>
                        <TableCell>{i + 1}</TableCell>
                        <TableCell>{p.displayName}</TableCell>
                        <TableCell>{p.category}</TableCell>
                        <TableCell align="right">{p.purchaseCount}</TableCell>
                        <TableCell align="right">
                          {p.avgIntervalDays ? `${p.avgIntervalDays}` : "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Box sx={{ display: "flex", gap: 2, flexWrap: "wrap" }}>
        <Button variant="contained" href="/inventory">
          在庫を管理する
        </Button>
        <Button variant="contained" color="success" href="/shopping-list">
          買い物リストを作成
        </Button>
      </Box>
    </Box>
  );
}
