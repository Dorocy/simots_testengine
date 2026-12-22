import type { NextConfig } from "next";

const verificationProxyUrl =
  process.env.VERIFICATION_PROXY_URL
  ?? process.env.BACKEND_PROXY_URL
  ?? "https://simotstestengine-production.up.railway.app";
const fixProxyUrl =
  process.env.FIX_PROXY_URL
  ?? process.env.BACKEND_PROXY_URL
  ?? "https://simotstestengine-production.up.railway.app";

// ezAAS Assistant(챗봇) 서버. 브라우저는 /assistant-api/* 로 호출하고 Next가 프록시한다.
const assistantProxyUrl =
  process.env.ASSISTANT_PROXY_URL
  ?? "https://overview-fax-lunch-chambers.trycloudflare.com";

// LLM 자동 수정(/repair) 서버(aas-verify). 브라우저는 /repair-api/* 로 호출하고 Next가 프록시한다.
const repairProxyUrl = process.env.REPAIR_PROXY_URL ?? "http://te.amrc.kr";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
    // LLM 답변과 자동 수정(/repair: KG 조회 + LLM)은 몇 분씩 걸려 프록시 대기 시간을 늘린다.
    proxyTimeout: 600_000,
  },

  async rewrites() {
    return [
      {
        source: "/assistant-api/:path*",
        destination: `${assistantProxyUrl}/api/:path*`,
      },
      {
        source: "/repair-api/:path*",
        destination: `${repairProxyUrl}/:path*`,
      },
      {
        source: "/api/verification/fix",
        destination: `${fixProxyUrl}/verification/fix`,
      },
      {
        source: "/api/:path*",
        destination: `${verificationProxyUrl}/:path*`,
      },
    ];
  },
};

export default nextConfig;
