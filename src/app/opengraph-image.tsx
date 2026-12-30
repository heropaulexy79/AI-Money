import { ImageResponse } from "next/og";

export const alt = "AI Money Playbook for Dummies — Never Go Broke in 2027";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          background: "linear-gradient(135deg, #061329 0%, #0A1C38 65%, #102A52 100%)",
          padding: "56px 68px",
          fontFamily: "sans-serif",
          position: "relative",
        }}
      >
        {/* Left copy */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            maxWidth: "660px",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              color: "#FFC52F",
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: "0.14em",
              marginBottom: 18,
            }}
          >
            2027 IS CLOSER THAN YOU THINK
          </div>

          <div
            style={{
              fontSize: 64,
              fontWeight: 800,
              lineHeight: 1.05,
              color: "#FFFFFF",
              marginBottom: 20,
            }}
          >
            NEVER GO BROKE IN 2027.
          </div>

          <div
            style={{
              fontSize: 26,
              lineHeight: 1.4,
              color: "#B8C2D1",
              marginBottom: 34,
            }}
          >
            AI Money Playbook for Dummies — Discover practical ways to turn AI
            tools into valuable skills. No coding required.
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 18,
            }}
          >
            <div
              style={{
                background: "#FFC52F",
                color: "#061329",
                fontSize: 26,
                fontWeight: 800,
                padding: "14px 30px",
                borderRadius: 12,
              }}
            >
              GET YOUR COPY — ₦3,000
            </div>
            <div
              style={{
                color: "#FFAA18",
                fontSize: 20,
                fontWeight: 600,
              }}
            >
              One-time payment
            </div>
          </div>
        </div>

        {/* Right 3D-style Book Cover */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 310,
            height: 440,
            background: "linear-gradient(160deg, #0E2547 0%, #061329 100%)",
            border: "2px solid rgba(255, 197, 47, 0.55)",
            borderRadius: 18,
            padding: "32px 26px",
            boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
          }}
        >
          <div
            style={{
              color: "#FFC52F",
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.14em",
            }}
          >
            BEGINNER&apos;S PRACTICAL GUIDE
          </div>

          <div style={{ display: "flex", flexDirection: "column" }}>
            <div
              style={{
                color: "#FFFFFF",
                fontSize: 40,
                fontWeight: 800,
                lineHeight: 1.05,
              }}
            >
              AI MONEY PLAYBOOK
            </div>
            <div
              style={{
                marginTop: 12,
                background: "#FFC52F",
                color: "#061329",
                fontSize: 16,
                fontWeight: 800,
                padding: "6px 12px",
                borderRadius: 6,
                alignSelf: "flex-start",
              }}
            >
              FOR DUMMIES
            </div>
          </div>

          <div
            style={{
              borderTop: "1px solid rgba(255,197,47,0.35)",
              paddingTop: 14,
              color: "#B8C2D1",
              fontSize: 15,
              fontWeight: 600,
            }}
          >
            NO CODING REQUIRED
          </div>
        </div>
      </div>
    ),
    { ...size }
  );
}

