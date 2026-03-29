"use client";

import { useEffect, useState, useMemo, useCallback, useRef } from "react";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TablePagination from "@mui/material/TablePagination";
import TableSortLabel from "@mui/material/TableSortLabel";
import Paper from "@mui/material/Paper";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Select from "@mui/material/Select";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import InputAdornment from "@mui/material/InputAdornment";
import SearchIcon from "@mui/icons-material/Search";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import CircularProgress from "@mui/material/CircularProgress";

type Product = {
  product_id: string;
  display_name: string;
  brand: string | null;
  category: string;
  typical_weight: string | null;
  raw_names: string[];
  purchase_count: number;
  total_quantity: number;
  first_purchased: string | null;
  last_purchased: string | null;
  avg_price: number | null;
  min_price: number | null;
  max_price: number | null;
  avg_purchase_interval_days: number | null;
};

type SortField = "display_name" | "category" | "brand" | "purchase_count" | "avg_price" | "last_purchased";
type SortDirection = "asc" | "desc";

const COLUMNS: { field: SortField; label: string; align: "left" | "right" | "center"; hiddenOn?: object }[] = [
  { field: "display_name", label: "商品名", align: "left" },
  { field: "category", label: "カテゴリ", align: "left" },
  { field: "brand", label: "ブランド", align: "left", hiddenOn: { xs: "none", md: "table-cell" } },
  { field: "purchase_count", label: "購入回数", align: "center" },
  { field: "avg_price", label: "平均価格", align: "right" },
  { field: "last_purchased", label: "最終購入日", align: "right", hiddenOn: { xs: "none", sm: "table-cell" } },
];

function compareWithNullLast<T>(a: T | null | undefined, b: T | null | undefined, direction: SortDirection): number {
  const aNull = a == null || a === "";
  const bNull = b == null || b === "";
  if (aNull && bNull) return 0;
  if (aNull) return 1;
  if (bNull) return -1;

  if (typeof a === "number" && typeof b === "number") {
    return direction === "asc" ? a - b : b - a;
  }
  const aStr = String(a);
  const bStr = String(b);
  return direction === "asc" ? aStr.localeCompare(bStr) : bStr.localeCompare(aStr);
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Table state
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [sortField, setSortField] = useState<SortField>("purchase_count");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch products
  useEffect(() => {
    fetch("/api/products")
      .then((r) => {
        if (!r.ok) throw new Error("商品データの取得に失敗");
        return r.json();
      })
      .then((data) => {
        setProducts(data);
        setLoading(false);
      })
      .catch((e) => {
        setError(e.message);
        setLoading(false);
      });
  }, []);

  // Debounced search
  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    debounceTimerRef.current = setTimeout(() => {
      setDebouncedSearch(value);
      setPage(0);
    }, 300);
  }, []);

  // Extract unique categories
  const categories = useMemo(() => {
    const cats = [...new Set(products.map((p) => p.category))];
    return cats.sort((a, b) => a.localeCompare(b));
  }, [products]);

  // Data processing pipeline: search → filter → sort → paginate
  const processedData = useMemo(() => {
    let filtered = products;

    // Text search
    if (debouncedSearch) {
      const query = debouncedSearch.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.display_name.toLowerCase().includes(query) ||
          (p.brand && p.brand.toLowerCase().includes(query)) ||
          p.category.toLowerCase().includes(query)
      );
    }

    // Category filter
    if (categoryFilter) {
      filtered = filtered.filter((p) => p.category === categoryFilter);
    }

    // Sort
    const sorted = [...filtered].sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];
      return compareWithNullLast(aVal, bVal, sortDirection);
    });

    return sorted;
  }, [products, debouncedSearch, categoryFilter, sortField, sortDirection]);

  // Paginated slice
  const paginatedData = useMemo(() => {
    const start = page * rowsPerPage;
    return processedData.slice(start, start + rowsPerPage);
  }, [processedData, page, rowsPerPage]);

  const handleSortChange = (field: SortField) => {
    if (field === sortField) {
      setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
    setPage(0);
  };

  const handleCategoryChange = (value: string) => {
    setCategoryFilter(value);
    setPage(0);
  };

  const handleResetAll = () => {
    setSearchQuery("");
    setDebouncedSearch("");
    setCategoryFilter("");
    setSortField("purchase_count");
    setSortDirection("desc");
    setPage(0);
  };

  const hasActiveFilters = debouncedSearch || categoryFilter || sortField !== "purchase_count" || sortDirection !== "desc";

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
        商品一覧
      </Typography>

      {/* Search, Filter, Result count, Reset */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 2, alignItems: "center" }}>
        <TextField
          size="small"
          placeholder="商品名・ブランド・カテゴリで検索"
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
          sx={{ minWidth: 240, flexGrow: 1, maxWidth: 400 }}
        />
        <FormControl size="small" sx={{ minWidth: 160 }}>
          <InputLabel>カテゴリ</InputLabel>
          <Select
            value={categoryFilter}
            label="カテゴリ"
            onChange={(e) => handleCategoryChange(e.target.value)}
          >
            <MenuItem value="">すべて</MenuItem>
            {categories.map((cat) => (
              <MenuItem key={cat} value={cat}>
                {cat}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <Chip
          label={`${processedData.length} 件`}
          size="small"
          color={processedData.length === products.length ? "default" : "primary"}
          variant={processedData.length === products.length ? "outlined" : "filled"}
        />
        {hasActiveFilters && (
          <Button
            size="small"
            startIcon={<ClearAllIcon />}
            onClick={handleResetAll}
            variant="outlined"
          >
            リセット
          </Button>
        )}
      </Box>

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress />
        </Box>
      ) : (
        <Paper variant="outlined">
          <TableContainer>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  {COLUMNS.map((col) => (
                    <TableCell
                      key={col.field}
                      align={col.align}
                      sx={col.hiddenOn ? { display: col.hiddenOn } : undefined}
                      sortDirection={sortField === col.field ? sortDirection : false}
                    >
                      <TableSortLabel
                        active={sortField === col.field}
                        direction={sortField === col.field ? sortDirection : "asc"}
                        onClick={() => handleSortChange(col.field)}
                      >
                        {col.label}
                      </TableSortLabel>
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedData.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={COLUMNS.length} align="center" sx={{ py: 6 }}>
                      <Typography color="text.secondary">
                        該当する商品がありません
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedData.map((p) => (
                    <TableRow key={p.product_id} hover>
                      <TableCell>
                        <Typography variant="body2" fontWeight={500}>
                          {p.display_name}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Typography variant="caption" color="text.secondary">
                          {p.category}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ display: { xs: "none", md: "table-cell" } }}>
                        {p.brand || "-"}
                      </TableCell>
                      <TableCell align="center">{p.purchase_count}</TableCell>
                      <TableCell align="right">
                        {p.avg_price != null ? `¥${Math.round(p.avg_price).toLocaleString()}` : "-"}
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{ display: { xs: "none", sm: "table-cell" } }}
                      >
                        {p.last_purchased || "-"}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={processedData.length}
            page={page}
            onPageChange={(_e, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={[10, 25, 50, 100]}
            labelRowsPerPage="表示件数:"
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} / ${count}`}
          />
        </Paper>
      )}
    </Box>
  );
}
