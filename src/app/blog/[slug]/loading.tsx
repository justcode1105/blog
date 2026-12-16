import Link from "next/link";

export default function ArticleLoading() {
  return (
    <main className="mx-auto w-full max-w-6xl px-6 pb-20 md:px-10">
      <div className="animate-pulse space-y-8">
        {/* Header skeleton */}
        <header className="pb-10 pt-12 text-center md:pt-16">
          <div className="relative mx-auto flex max-w-3xl flex-col">
            <div className="order-1 mx-auto h-12 w-full max-w-2xl bg-[#dbeafe] rounded-lg" />
            <div className="order-1 mx-auto mt-4 h-10 w-3/4 bg-[#dbeafe] rounded-lg" />
            <div className="order-1 mx-auto mt-3 h-8 w-1/2 bg-[#dbeafe] rounded-lg" />
          </div>
        </header>

        {/* Cover image skeleton */}
        <div className="aspect-[16/9] overflow-hidden rounded-[2rem] bg-[#dbeafe]" />

        {/* Article body skeleton */}
        <div className="prose mx-auto mt-12 max-w-2xl">
          <div className="h-8 w-3/4 bg-[#dbeafe] rounded" />
          <div className="mt-6 h-4 w-full bg-[#dbeafe] rounded" />
          <div className="mt-4 h-4 w-5/6 bg-[#dbeafe] rounded" />
          <div className="mt-4 h-4 w-4/5 bg-[#dbeafe] rounded" />
          <div className="mt-8 h-6 w-1/2 bg-[#dbeafe] rounded" />
          <div className="mt-4 h-4 w-full bg-[#dbeafe] rounded" />
          <div className="mt-4 h-4 w-4/5 bg-[#dbeafe] rounded" />
        </div>

        {/* Related posts skeleton */}
        <section className="mt-16 border-t-2 border-[#0f172a] pt-7">
          <div className="h-8 w-1/3 bg-[#dbeafe] rounded mb-6" />
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="group">
                <div className="mb-3 aspect-[16/9] overflow-hidden rounded-xl bg-[#dbeafe]" />
                <div className="h-6 w-3/4 bg-[#dbeafe] rounded" />
                <div className="mt-2 h-4 w-5/6 bg-[#dbeafe] rounded" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}