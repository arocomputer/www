export default function Home() {
  return (
    <main className="min-h-screen px-6 py-10">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-5xl items-center">
        <section className="max-w-2xl">
          <p className="mb-6 text-sm uppercase tracking-[0.24em] text-muted">
            Fresh start
          </p>
          <h1 className="text-balance text-4xl font-medium tracking-[-0.04em] sm:text-6xl">
            A blank canvas for the next direction.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
            This scaffold is ready for a new story, visual system, and product
            direction.
          </p>
        </section>
      </div>
    </main>
  );
}
