import { ethers } from "https://cdn.jsdelivr.net/npm/ethers@6/dist/ethers.min.js";

const SEPOLIA_CHAIN_HEX = "0xaa36a7";
const LS_KEY = "lab14_mytoken_address";
const DECIMALS = 18;

let abi;
let provider;
let signer;
let contract;
let iface;

const $ = (id) => document.getElementById(id);

const setStatus = (el, text, kind) => {
  if (!el) return;
  el.textContent = text;
  el.className = "status" + (kind ? " " + kind : "");
};

const friendlyError = (err) => {
  if (err?.code === "ACTION_REJECTED") {
    return "You rejected the request in MetaMask.";
  }
  const data = err?.data ?? err?.error?.data;
  if (iface && data) {
    try {
      const pe = iface.parseError(data);
      if (pe?.name === "EnforcedPause") {
        return "Transfers are paused. The owner must unpause first.";
      }
      if (pe?.name === "NotOwner") {
        return "Only the contract owner can do this.";
      }
      if (pe?.name === "ExpectedPause") {
        return "This action only works while the contract is paused (e.g. unpause).";
      }
    } catch {
      /* ignore */
    }
  }
  return err?.shortMessage || err?.message || String(err);
};

const ensureSepolia = async () => {
  if (!window.ethereum) throw new Error("MetaMask not found");
  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: SEPOLIA_CHAIN_HEX }],
    });
  } catch (e) {
    if (e?.code === 4902) {
      await window.ethereum.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: SEPOLIA_CHAIN_HEX,
            chainName: "Sepolia",
            nativeCurrency: { name: "Sepolia ETH", symbol: "ETH", decimals: 18 },
            rpcUrls: ["https://rpc.sepolia.org"],
            blockExplorerUrls: ["https://sepolia.etherscan.io"],
          },
        ],
      });
      return;
    }
    throw e;
  }
};

const loadAbi = async () => {
  const res = await fetch(new URL("./abi.json", import.meta.url));
  if (!res.ok) throw new Error("Could not load abi.json (serve the folder over HTTP).");
  return res.json();
};

const applyContract = async () => {
  const addr = $("ca").value.trim();
  if (!addr || !ethers.isAddress(addr)) {
    contract = null;
    iface = null;
    $("meta").innerHTML = "<code>Invalid or empty address</code>";
    return;
  }
  localStorage.setItem(LS_KEY, addr);
  iface = new ethers.Interface(abi);
  contract = new ethers.Contract(addr, abi, signer);
  const [name, symbol] = await Promise.all([contract.name(), contract.symbol()]);
  $("meta").innerHTML = `<code>${name} (${symbol})</code>`;
};

const refreshUi = async () => {
  if (!contract || !signer) return;
  const me = await signer.getAddress();
  const raw = await contract.getBalance(me);
  $("bal").textContent = `${ethers.formatUnits(raw, DECIMALS)} ${await contract.symbol()}`;
  const paused = await contract.paused();
  const p = $("pause-pill");
  p.textContent = paused ? "Paused" : "Active";
  p.className = "pill " + (paused ? "off" : "on");

  const own = await contract.owner();
  const isOwner = own.toLowerCase() === me.toLowerCase();
  $("owner-ui").style.display = isOwner ? "block" : "none";
  $("owner-btns").style.display = isOwner ? "flex" : "none";
};

const waitTx = async (txPromise, el) => {
  setStatus(el, "Transaction pending in wallet / network…", "pending");
  const tx = await txPromise;
  setStatus(el, "Waiting for confirmation…", "pending");
  const receipt = await tx.wait();
  if (receipt.status === 0) {
    setStatus(el, "Transaction reverted (status 0).", "err");
  } else {
    setStatus(el, `Confirmed in block ${receipt.blockNumber}.`, "ok");
  }
  await refreshUi();
};

const onConnect = async () => {
  setStatus($("conn-status"), "Connecting…", "pending");
  try {
    abi = await loadAbi();
    await ensureSepolia();
    await window.ethereum.request({ method: "eth_requestAccounts" });
    provider = new ethers.BrowserProvider(window.ethereum);
    signer = await provider.getSigner();
    const a = await signer.getAddress();
    $("addr").textContent = a;
    $("net-pill").textContent = "Sepolia";
    $("net-pill").className = "pill on";
    if ($("ca").value) await applyContract();
    await refreshUi();
    setStatus($("conn-status"), "Connected.", "ok");
  } catch (e) {
    setStatus($("conn-status"), friendlyError(e), "err");
  }
};

$("connect").addEventListener("click", onConnect);
const onCa = async () => {
  if (!signer) return;
  try {
    await applyContract();
    await refreshUi();
  } catch (e) {
    setStatus($("conn-status"), friendlyError(e), "err");
  }
};
$("ca").addEventListener("change", onCa);
$("ca").addEventListener("input", onCa);

$("ca").value = localStorage.getItem(LS_KEY) || "";

$("btn-tx").addEventListener("click", async () => {
  if (!contract) {
    setStatus($("tx1"), "Set a valid contract address and connect first.", "err");
    return;
  }
  const to = $("t-to").value.trim();
  const amt = $("t-amt").value.trim();
  if (!ethers.isAddress(to)) {
    setStatus($("tx1"), "Invalid recipient address.", "err");
    return;
  }
  try {
    const v = ethers.parseUnits(amt || "0", DECIMALS);
    setStatus($("tx1"), "…", "pending");
    await waitTx(contract.transfer(to, v), $("tx1"));
  } catch (e) {
    setStatus($("tx1"), friendlyError(e), "err");
  }
});

$("btn-app").addEventListener("click", async () => {
  if (!contract) {
    setStatus($("tx2"), "Set a valid contract address and connect first.", "err");
    return;
  }
  const sp = $("a-sp").value.trim();
  const amt = $("a-amt").value.trim();
  if (!ethers.isAddress(sp)) {
    setStatus($("tx2"), "Invalid spender address.", "err");
    return;
  }
  try {
    const v = ethers.parseUnits(amt || "0", DECIMALS);
    await waitTx(contract.approve(sp, v), $("tx2"));
  } catch (e) {
    setStatus($("tx2"), friendlyError(e), "err");
  }
});

$("btn-tf").addEventListener("click", async () => {
  if (!contract) {
    setStatus($("tx3"), "Set a valid contract address and connect first.", "err");
    return;
  }
  const from = $("f-from").value.trim();
  const to = $("f-to").value.trim();
  const amt = $("f-amt").value.trim();
  if (!ethers.isAddress(from) || !ethers.isAddress(to)) {
    setStatus($("tx3"), "Invalid from or to address.", "err");
    return;
  }
  try {
    const v = ethers.parseUnits(amt || "0", DECIMALS);
    await waitTx(contract.transferFrom(from, to, v), $("tx3"));
  } catch (e) {
    setStatus($("tx3"), friendlyError(e), "err");
  }
});

$("btn-pause").addEventListener("click", async () => {
  if (!contract) return;
  try {
    await waitTx(contract.pause(), $("conn-status"));
  } catch (e) {
    setStatus($("conn-status"), friendlyError(e), "err");
  }
});

$("btn-unpause").addEventListener("click", async () => {
  if (!contract) return;
  try {
    await waitTx(contract.unpause(), $("conn-status"));
  } catch (e) {
    setStatus($("conn-status"), friendlyError(e), "err");
  }
});

if (window.ethereum) {
  window.ethereum.on("chainChanged", () => window.location.reload());
  window.ethereum.on("accountsChanged", () => window.location.reload());
}
