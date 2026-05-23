import AdminLayout from "@/components/admin/AdminLayout";
import AdminInventoryContent from "@/pages/AdminInventory";

export default function AdminCatalog() {
  return (
    <AdminLayout>
      <div className="p-6 lg:p-8">
        <AdminInventoryContent />
      </div>
    </AdminLayout>
  );
}
