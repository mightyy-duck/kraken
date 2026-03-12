// app/products/page.tsx
"use client";
export default function Page() {
  console.debug("loading main");

  // Data fetching for the main content happens within the ProductList component or here
  return (
    <section>
      <h1>Loading from app loading...</h1>
      {/* Use Suspense if ProductList is a client component or for fine-grained control */}
      {/* <Suspense fallback={<p>Loading products...</p>}>
        <>Page content</>
      </Suspense> */}
    </section>
  );
}
