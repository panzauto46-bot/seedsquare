import { ONYX_NETWORK } from "../config/network";

interface AdenaAccountResponse {
  status: string;
  data?: { address?: string; chainId?: string };
  message?: string;
}

interface AdenaTxResponse {
  status: string;
  data?: { hash?: string };
  message?: string;
}

interface AdenaProvider {
  AddEstablish: (name: string) => Promise<{ status: string; message?: string }>;
  GetAccount: () => Promise<AdenaAccountResponse>;
  DoContract: (params: {
    messages: Array<{
      type: "/vm.m_call";
      value: {
        caller: string;
        send: string;
        pkg_path: string;
        func: string;
        args: string[];
      };
    }>;
    gasFee?: number;
    gasWanted?: number;
    memo?: string;
  }) => Promise<AdenaTxResponse>;
}

declare global {
  interface Window {
    adena?: AdenaProvider;
  }
}

export function isAdenaInstalled(): boolean {
  return typeof window !== "undefined" && typeof window.adena !== "undefined";
}

export async function connectAdena(): Promise<string> {
  if (!window.adena) {
    throw new Error("Adena Wallet extension not found. Install Adena to sign Onyx transactions.");
  }
  await window.adena.AddEstablish("SeedSquare");
  const acc = await window.adena.GetAccount();
  if (!acc.data?.address) {
    throw new Error(acc.message || "Failed to read Adena account address.");
  }
  return acc.data.address;
}

export async function callRealmMethod(params: {
  caller: string;
  realmPath: string;
  funcName: string;
  args: string[];
  sendUgnot?: number;
  memo?: string;
}): Promise<string> {
  if (!window.adena) {
    throw new Error("Adena Wallet extension is required to broadcast transactions.");
  }
  const sendStr = params.sendUgnot && params.sendUgnot > 0 ? `${params.sendUgnot}ugnot` : "";
  const res = await window.adena.DoContract({
    messages: [
      {
        type: "/vm.m_call",
        value: {
          caller: params.caller,
          send: sendStr,
          pkg_path: params.realmPath,
          func: params.funcName,
          args: params.args,
        },
      },
    ],
    gasFee: 1000000,
    gasWanted: 5000000,
    memo: params.memo || `SeedSquare (${ONYX_NETWORK.chainId})`,
  });
  if (res.status !== "success" || !res.data?.hash) {
    throw new Error(res.message || "Transaction rejected or failed in Adena.");
  }
  return res.data.hash;
}
