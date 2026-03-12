import Table from "@/components/ui/table/table";
function Page() {
  console.debug("page report");

  return (
    <>
      <Table endpoint={`/api/mock/report`} layout={"vertical"} />
    </>
  );
}

export default Page;
