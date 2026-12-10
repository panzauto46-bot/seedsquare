export const config = {
  matcher: "/",
};

export default async function middleware(request) {
  const accept = request.headers.get("accept") || "";
  if (!accept.toLowerCase().includes("text/markdown")) {
    return undefined;
  }

  const llmsUrl = new URL("/llms.txt", request.url);
  const res = await fetch(llmsUrl.toString());
  const markdown = await res.text();

  return new Response(markdown, {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Vary": "Accept",
      "Cache-Control": "public, max-age=300",
    },
  });
}
