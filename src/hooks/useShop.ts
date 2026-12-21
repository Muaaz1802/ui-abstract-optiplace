import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { shopApi, type CreateProductPayload, type ProductUpdatePayload } from "@/lib/api/shop";
import type { OrderStatus } from "@/data/catalog";

export const useProducts = (params?: { q?: string; category?: string; featured?: boolean; includeInactive?: boolean }) =>
  useQuery({ queryKey: ["products", params], queryFn: () => shopApi.getProducts(params) });

export const useProduct = (id: string | undefined) =>
  useQuery({ queryKey: ["product", id], queryFn: () => shopApi.getProduct(id!), enabled: !!id });

export const useCreateProduct = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (p: CreateProductPayload) => shopApi.createProduct(p), onSuccess: () => { qc.invalidateQueries({ queryKey: ["products"] }); qc.invalidateQueries({ queryKey: ["dashboard"] }); } });
};

export const useUpdateProduct = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: ({ id, data }: { id: string; data: ProductUpdatePayload }) => shopApi.updateProduct(id, data), onSuccess: () => { qc.invalidateQueries({ queryKey: ["products"] }); qc.invalidateQueries({ queryKey: ["product"] }); qc.invalidateQueries({ queryKey: ["dashboard"] }); } });
};

export const useDeleteProduct = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn: (id: string) => shopApi.deleteProduct(id), onSuccess: () => { qc.invalidateQueries({ queryKey: ["products"] }); qc.invalidateQueries({ queryKey: ["product"] }); qc.invalidateQueries({ queryKey: ["dashboard"] }); } });
};

export const useOrders = () =>
  useQuery({ queryKey: ["orders"], queryFn: () => shopApi.getOrders() });

export const useMyOrders = () =>
  useQuery({
    queryKey: ["my-orders"],
    queryFn: () => shopApi.getMyOrders(),
    refetchInterval: 15000,
  });

export const useTrackOrder = (orderNumber?: string | null, email?: string | null) =>
  useQuery({
    queryKey: ["track-order", orderNumber, email],
    queryFn: () => shopApi.trackOrder(orderNumber!, email!),
    enabled: !!orderNumber && !!email,
    refetchInterval: 15000,
    retry: false,
  });

export const useCreateOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: shopApi.createOrder,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["my-orders"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["products"] });
    },
  });
};

export const useUpdateOrderStatus = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status, numericId }: { id: string; status: OrderStatus; numericId?: number }) => shopApi.updateOrderStatus(id, status, numericId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["my-orders"] });
      qc.invalidateQueries({ queryKey: ["track-order"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
};

export const useDashboardStats = () =>
  useQuery({ queryKey: ["dashboard"], queryFn: () => shopApi.getDashboard() });
