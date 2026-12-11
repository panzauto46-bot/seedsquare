export const MAINNET_NETWORK = {
  chainId: "gnoland-1",
  rpcUrl: "https://rpc.gno.land",
  explorerBaseUrl: "https://gno.land",
  appBaseUrl: "https://seedsquare.vercel.app",
  llmsTxtUrl: "https://seedsquare.vercel.app/llms.txt",
  qfmathPackagePath: "gno.land/p/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/qfmath",
  svgchartPackagePath: "gno.land/p/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/svgchart",
  seedsquareRealmPath: "gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedsquare",
  seedbadgeRealmPath: "gno.land/r/g1gpcv8awnkmwgfgkaf25tswxwwvd75tkmyasfeh/seedbadge",
} as const;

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

function buildExplorerUrl(baseUrl: string, realmPath: string, subPath = ""): string {
  const cleanRealm = realmPath.replace(/^gno\.land/, "");
  if (!subPath) {
    return `${baseUrl}${cleanRealm}`;
  }
  return `${baseUrl}${cleanRealm}:${subPath}`;
}

export function buildGnowebUrl(realmPath: string, subPath = ""): string {
  return buildExplorerUrl(ONYX_NETWORK.explorerBaseUrl, realmPath, subPath);
}

export function buildMainnetGnowebUrl(realmPath: string, subPath = ""): string {
  return buildExplorerUrl(MAINNET_NETWORK.explorerBaseUrl, realmPath, subPath);
}
