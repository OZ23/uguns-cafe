import Editor from "./Editor";
import "./admin.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Uguns admin", robots: { index: false } };

export default function AdminPage() {
  return <Editor storage={process.env.BLOB_READ_WRITE_TOKEN ? "Vercel Blob" : "Lokālais disks (data/)"} />;
}
