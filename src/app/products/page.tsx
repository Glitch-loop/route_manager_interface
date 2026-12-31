"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Alert, Button, InputAdornment, Paper, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TextField,
} from "@mui/material";
import { toast } from "react-toastify";

import {
  deactivateProduct, insertProduct, insertProductPrice, reactivateProduct, updateProduct,
} from "@/shared/actions/productActions";
import SortableList from "@/shared/components/SortableList/SortableList";
import { ProductDTO } from "@/shared/dtos/ProductDTO";
import { useProducts } from "@/shared/hooks/products/useProducts";
import { getLatestBasePrice } from "@/app/products/productUtils";

const defaultMeasurementUnitId = "4ec2e2fc-625b-4b45-a75f-4b028fb32ea0";

interface ProductForm {
  productName: string;
  barcode: string;
  cost: string;
  quantityPresentation: string;
  basePrice: string;
}

const emptyForm: ProductForm = {
  productName: "",
  barcode: "",
  cost: "",
  quantityPresentation: "",
  basePrice: "",
};

function getPriceLabel(product: ProductDTO): string {
  try {
    const price = getLatestBasePrice(product.product_price);
    return price ? `$${price.price.toFixed(2)}` : "Sin precio base";
  } catch {
    return "Fecha de precio inválida";
  }
}

export default function ProductPage() {
  const { products, isLoading, error, fetchProducts } = useProducts();
  const [selectedProduct, setSelectedProduct] = useState<ProductDTO | null>(null);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [showActive, setShowActive] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [orderedIds, setOrderedIds] = useState<string[]>([]);

  const productsById = useMemo(
    () => new Map(products.map((product) => [product.id_product, product])),
    [products]
  );
  const savedOrder = useMemo(
    () => [...products].sort((a, b) => a.order_to_show - b.order_to_show).map((product) => product.id_product),
    [products]
  );
  const orderChanged = orderedIds.length === savedOrder.length &&
    orderedIds.some((id, index) => id !== savedOrder[index]);
  const busy = isSaving || isLoading;

  useEffect(() => {
    setOrderedIds(savedOrder);
  }, [savedOrder]);

  const resetForm = () => {
    setSelectedProduct(null);
    setForm(emptyForm);
  };

  const selectProduct = (product: ProductDTO) => {
    try {
      const basePrice = getLatestBasePrice(product.product_price);
      setSelectedProduct(product);
      setForm({
        productName: product.product_name,
        barcode: product.barcode ?? "",
        cost: String(product.cost),
        quantityPresentation: String(product.quantity_presentation),
        basePrice: basePrice ? String(basePrice.price) : "",
      });
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : "No se pudo leer el precio base.");
    }
  };

  const changeField = (field: keyof ProductForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const parseForm = () => {
    const productName = form.productName.trim();
    const cost = Number(form.cost);
    const quantityPresentation = Number(form.quantityPresentation);
    const basePrice = Number(form.basePrice);

    if (!productName || !form.cost.trim() || !form.quantityPresentation.trim() || !form.basePrice.trim() ||
      !Number.isFinite(cost) || cost < 0 ||
      !Number.isFinite(quantityPresentation) || quantityPresentation <= 0 ||
      !Number.isFinite(basePrice) || basePrice < 0) {
      toast.error("Ingrese un nombre, costo y precio válidos, y una cantidad de presentación mayor que cero.");
      return null;
    }

    return { productName, cost, quantityPresentation, basePrice };
  };

  const handleSave = async () => {
    const values = parseForm();
    if (!values) return;

    setIsSaving(true);
    let productUpdated = false;
    try {
      if (selectedProduct) {
        const previousPrice = getLatestBasePrice(selectedProduct.product_price);
        await updateProduct({
          ...selectedProduct,
          product_name: values.productName,
          barcode: form.barcode.trim(),
          cost: values.cost,
          quantity_presentation: values.quantityPresentation,
        });
        productUpdated = true;
        if (!previousPrice || previousPrice.price !== values.basePrice) {
          await insertProductPrice(selectedProduct.id_product, { price: values.basePrice });
        }
        toast.success("Producto actualizado correctamente.");
      } else {
        await insertProduct({
          product_name: values.productName,
          barcode: form.barcode.trim() || undefined,
          cost: values.cost,
          quantity_presentation: values.quantityPresentation,
          id_measurement_unit: defaultMeasurementUnitId,
          order_to_show: Math.max(0, ...products.map((product) => product.order_to_show)) + 1,
          base_price: values.basePrice,
        });
        toast.success("Producto agregado correctamente.");
      }
      resetForm();
      await fetchProducts(showActive);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      toast.error(productUpdated
        ? `Se actualizaron los datos, pero no el precio: ${message}`
        : `No se pudo guardar el producto: ${message}`);
      if (productUpdated) await fetchProducts(showActive);
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async () => {
    if (!selectedProduct) return;
    setIsSaving(true);
    try {
      if (showActive) {
        await deactivateProduct(selectedProduct.id_product);
        toast.success("Producto desactivado correctamente.");
      } else {
        await reactivateProduct(selectedProduct.id_product);
        toast.success("Producto reactivado correctamente.");
      }
      resetForm();
      await fetchProducts(showActive);
    } catch (error: unknown) {
      toast.error(`No se pudo cambiar el estado: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setIsSaving(false);
    }
  };

  const switchStatus = async (active: boolean) => {
    if (active === showActive) return;
    resetForm();
    setShowActive(active);
    await fetchProducts(active);
  };

  const saveOrder = async () => {
    setIsSaving(true);
    try {
      for (let index = 0; index < orderedIds.length; index++) {
        const product = productsById.get(orderedIds[index]);
        if (!product) throw new Error("No se encontró un producto del orden.");
        const order = index + 1;
        if (product.order_to_show !== order) {
          await updateProduct({ ...product, order_to_show: order });
        }
      }
      toast.success("Orden de productos actualizado.");
    } catch (error: unknown) {
      toast.error(`No se pudo guardar todo el orden; algunos productos pueden haberse actualizado: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      resetForm();
      await fetchProducts(showActive);
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col p-4 gap-3 overflow-y-auto">
      <div className="flex flex-wrap gap-2">
        <Button variant={showActive ? "contained" : "outlined"} onClick={() => switchStatus(true)} disabled={busy}>Activos</Button>
        <Button variant={!showActive ? "contained" : "outlined"} onClick={() => switchStatus(false)} disabled={busy}>Inactivos</Button>
        <Button onClick={() => fetchProducts(showActive)} disabled={busy}>Actualizar lista</Button>
      </div>
      {error && <Alert severity="error">No se pudieron cargar los productos. Intente actualizar la lista.</Alert>}
      {isLoading && <p>Cargando productos...</p>}
      <div className="w-full flex flex-col lg:flex-row gap-4">
        <div className="lg:w-1/3">
          <TableContainer component={Paper} sx={{ maxHeight: 337 }}>
            <Table stickyHeader>
              <TableHead><TableRow><TableCell>Nombre del producto</TableCell><TableCell>Precio base</TableCell></TableRow></TableHead>
              <TableBody>
                {!error && savedOrder.map((id) => {
                  const product = productsById.get(id);
                  if (!product) return null;
                  return (
                    <TableRow key={id} hover selected={selectedProduct?.id_product === id} tabIndex={0}
                      onClick={() => { if (!busy) selectProduct(product); }}
                      onKeyDown={(event) => {
                        if (!busy && (event.key === "Enter" || event.key === " ")) {
                          event.preventDefault();
                          selectProduct(product);
                        }
                      }}
                      className="cursor-pointer">
                      <TableCell>{product.product_name}</TableCell><TableCell>{getPriceLabel(product)}</TableCell>
                    </TableRow>
                  );
                })}
                {!isLoading && !error && products.length === 0 && <TableRow><TableCell colSpan={2}>No hay productos.</TableCell></TableRow>}
              </TableBody>
            </Table>
          </TableContainer>
        </div>
        <div className="flex-1 flex flex-col gap-4">
          <TextField label="Nombre de producto" value={form.productName} onChange={(event) => changeField("productName", event.target.value)} disabled={busy || !showActive} fullWidth />
          <TextField label="Código de barras" value={form.barcode} onChange={(event) => changeField("barcode", event.target.value)} disabled={busy || !showActive} fullWidth />
          <div className="flex flex-wrap gap-4">
            <TextField label="Cantidad de presentación" type="number" value={form.quantityPresentation} onChange={(event) => changeField("quantityPresentation", event.target.value)} disabled={busy || !showActive} slotProps={{ htmlInput: { min: 0, step: "any" } }} />
            <TextField label="Costo" type="number" value={form.cost} onChange={(event) => changeField("cost", event.target.value)} disabled={busy || !showActive} slotProps={{ htmlInput: { min: 0, step: "any" }, input: { startAdornment: <InputAdornment position="start">$</InputAdornment> } }} />
            <TextField label="Precio base" type="number" value={form.basePrice} onChange={(event) => changeField("basePrice", event.target.value)} disabled={busy || !showActive} slotProps={{ htmlInput: { min: 0, step: "any" }, input: { startAdornment: <InputAdornment position="start">$</InputAdornment> } }} />
          </div>
          <div className="flex flex-wrap gap-4">
            <Button variant="contained" color="warning" onClick={resetForm} disabled={busy}>Cancelar</Button>
            <Button variant="contained" color="success" onClick={handleSave} disabled={busy || !!error || !showActive}>{selectedProduct ? "Actualizar" : "Insertar"}</Button>
            <Button variant="contained" color={showActive ? "error" : "success"} onClick={handleStatusChange} disabled={busy || !!error || !selectedProduct}>{showActive ? "Desactivar" : "Reactivar"}</Button>
          </div>
        </div>
      </div>
      {showActive && !error && (
        <Paper className="p-3" sx={{ maxWidth: 500 }}>
          <p>En este orden aparecerán los productos. Arrastre o use las flechas para ordenarlos.</p>
          <SortableList
            items={orderedIds.flatMap((id) => {
              const product = productsById.get(id);
              return product ? [{ id, label: product.product_name }] : [];
            })}
            onOrderChange={(items) => setOrderedIds(items.map((item) => item.id))}
            disabled={busy || !!error}
          />
          <Button onClick={saveOrder} disabled={busy || !!error || !orderChanged}>Guardar orden</Button>
        </Paper>
      )}
    </div>
  );
}
