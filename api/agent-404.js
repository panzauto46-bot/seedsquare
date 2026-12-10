export default function handler(req, res) {
  const path = (req.url || "/").split("?")[0];
  res.statusCode = 404;
  res.setHeader("Content-Type", "text/markdown; charset=utf-8");
  res.setHeader("Vary", "Accept");
  res.end(
    [
      "# 404 — Page Not Found",
      "",
      `No SeedSquare resource exists at \`${path}\`.`,
      "",
      "## Helpful Endpoints",
      "- SeedSquare Web Hub: https://seedsquare.vercel.app/",
      "- Agent Specification (`llms.txt`): https://seedsquare.vercel.app/llms.txt",
      "- Agent Playbook: https://seedsquare.vercel.app/agent-skill.md",
      "- Sitemap: https://seedsquare.vercel.app/sitemap.xml",
      "",
    ].join("\n")
  );
}
