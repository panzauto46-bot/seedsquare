export const ONYX_NETWORK = {
  chainId: "onyx-1",
  rpcUrl: "https://rpc.onyx.testnets.gno.land",
  fallbackRpcUrl: "https://rpc.latest.testnets.gno.land:443",
  explorerBaseUrl: "https://onyx.testnets.gno.land",
  faucetUrl: "https://onyx.testnets.gno.land/faucet",
  appBaseUrl: "https://seedsquare.vercel.app",
  llmsTxtUrl: "https://seedsquare.vercel.app/llms.txt",
  qfmathPackagePath: "gno.land/p/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/qfmath",
  svgchartPackagePath: "gno.land/p/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/svgchart",
  seedsquareRealmPath: "gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare",
  seedbadgeRealmPath: "gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedbadge",
} as const;

export function buildGnowebUrl(realmPath: string, subPath = ""): string {
  const cleanRealm = realmPath.replace(/^gno\.land/, "");
  if (!subPath) {
    return `${ONYX_NETWORK.explorerBaseUrl}${cleanRealm}`;
  }
  return `${ONYX_NETWORK.explorerBaseUrl}${cleanRealm}:${subPath}`;
}
