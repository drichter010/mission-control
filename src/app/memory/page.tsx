import PageHeader from "@/components/PageHeader";
import MemoryWorkspace from "@/components/MemoryWorkspace";

export default function MemoryPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <PageHeader
        title="Memory"
        status={{ label: "LIVE · WATCHING memory/", tone: "online" }}
      />
      <div className="flex-1 px-8 py-8 max-w-6xl">
        <MemoryWorkspace />
      </div>
    </div>
  );
}
