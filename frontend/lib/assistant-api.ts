/**
 * ezAAS Assistant 챗봇 API 클라이언트.
 *
 * 기본값은 Next rewrite(`/assistant-api/*` → `${ASSISTANT_PROXY_URL}/api/*`)를 통해
 * 같은 출처로 호출해 CORS 문제를 피한다. 브라우저에서 직접 호출하려면
 * `NEXT_PUBLIC_ASSISTANT_API_URL`에 Assistant의 `/api` 주소를 지정한다.
 */
const ASSISTANT_API_BASE_URL =
  process.env.NEXT_PUBLIC_ASSISTANT_API_URL ?? "/assistant-api";

export interface AssistantReference {
  title: string;
  url: string;
}

export interface AssistantResponse {
  session_id: string;
  message: string;
  data: {
    retrieved?: AssistantReference[];
    [key: string]: unknown;
  } | null;
}

async function parseAssistantResponse(response: Response): Promise<AssistantResponse> {
  if (!response.ok) {
    throw new Error(`Assistant 서버 오류 (HTTP ${response.status})`);
  }
  const body = (await response.json()) as Partial<AssistantResponse>;
  if (typeof body.session_id !== "string" || typeof body.message !== "string") {
    throw new Error("Assistant 응답 형식이 올바르지 않습니다");
  }
  return { session_id: body.session_id, message: body.message, data: body.data ?? null };
}

/** 새 대화 세션을 시작하고 인사 메시지를 받는다. */
export async function startAssistantSession(): Promise<AssistantResponse> {
  const response = await fetch(`${ASSISTANT_API_BASE_URL}/chat/start`, { method: "GET" });
  return parseAssistantResponse(response);
}

/** 세션에 사용자 메시지를 보내고 답변을 받는다. */
export async function sendAssistantMessage(
  sessionId: string,
  message: string,
): Promise<AssistantResponse> {
  const response = await fetch(`${ASSISTANT_API_BASE_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, message }),
  });
  return parseAssistantResponse(response);
}

/** 응답의 참고 문서 목록에서 URL 기준 중복을 제거한다. */
export function uniqueReferences(data: AssistantResponse["data"]): AssistantReference[] {
  const seen = new Set<string>();
  return (data?.retrieved ?? []).filter((ref) => {
    if (!ref?.url || seen.has(ref.url)) return false;
    seen.add(ref.url);
    return true;
  });
}
