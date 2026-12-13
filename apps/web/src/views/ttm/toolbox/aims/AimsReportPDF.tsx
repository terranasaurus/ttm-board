import {
  Document,
  Page,
  Image as PdfImage,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";

import type {
  AgeResult,
  AimsScoreResult,
  DemographicsInput,
  Observations,
  Subscale,
} from "./lib";
import { AIMS_ITEMS, figureSrcFor, SUBSCALE_INFO } from "./lib";
import { formatAge } from "./lib/age";

/**
 * Build an absolute URL for a figure path so @react-pdf can fetch it.
 * In the browser the renderer needs a fully-qualified URL.
 */
function absoluteFigureUrl(path: string): string {
  if (typeof window !== "undefined")
    return new URL(path, window.location.origin).toString();
  return path;
}

const styles = StyleSheet.create({
  page: {
    padding: 36,
    fontSize: 9.5,
    fontFamily: "Helvetica",
    color: "#0f172a",
  },
  h1: { fontSize: 16, marginBottom: 2, fontFamily: "Helvetica-Bold" },
  h2: {
    fontSize: 11,
    marginTop: 12,
    marginBottom: 4,
    fontFamily: "Helvetica-Bold",
  },
  small: { fontSize: 8, color: "#64748b" },
  muted: { color: "#64748b" },
  row: { flexDirection: "row" },
  col: { flexDirection: "column" },
  card: {
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 4,
    padding: 8,
    marginBottom: 6,
  },
  tableHeader: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: "#0f172a",
    paddingBottom: 3,
    marginBottom: 3,
    fontFamily: "Helvetica-Bold",
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 0.5,
    borderBottomColor: "#e2e8f0",
    paddingVertical: 3,
  },
  cellSub: { width: "30%" },
  cellNum: { width: "17.5%", textAlign: "right" },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 2,
    borderBottomWidth: 0.5,
    borderBottomColor: "#f1f5f9",
  },
  itemFigure: { width: 24, height: 24, marginRight: 4, objectFit: "contain" },
  itemFigureGap: { width: 0, marginRight: 0 },
  itemIdx: { width: 36, color: "#64748b", fontSize: 8 },
  itemName: { flex: 1 },
  itemStatus: { width: 90, textAlign: "right", fontSize: 8 },
  badge: {
    fontSize: 7.5,
    paddingHorizontal: 4,
    paddingVertical: 1.5,
    borderRadius: 2,
    alignSelf: "flex-start",
  },
  badgeObserved: { backgroundColor: "#dcfce7", color: "#166534" },
  badgeNotObserved: { backgroundColor: "#f1f5f9", color: "#475569" },
  badgeBelowWindow: { backgroundColor: "#ecfeff", color: "#155e75" },
  badgeAboveWindow: { backgroundColor: "#f8fafc", color: "#94a3b8" },
  totalsCard: {
    borderWidth: 1,
    borderColor: "#0f172a",
    borderRadius: 4,
    padding: 10,
    marginVertical: 8,
  },
  totalsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  totalsValueXL: { fontSize: 24, fontFamily: "Helvetica-Bold" },
  warn: { color: "#b45309" },
  danger: { color: "#b91c1c" },
  footer: {
    marginTop: 14,
    paddingTop: 6,
    borderTopWidth: 0.5,
    borderTopColor: "#cbd5e1",
  },
});

interface Props {
  demo: DemographicsInput;
  age: AgeResult;
  observations: Observations;
  result: AimsScoreResult;
  generatedAt: string;
  notes?: string;
}

export function AimsReportPDF({
  demo,
  age,
  observations,
  result,
  generatedAt,
  notes,
}: Props) {
  const usedAge = age.isPreterm ? age.corrected : age.chronological;
  const subscaleOrder: Subscale[] = ["prone", "supine", "sit", "stand"];

  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        {/* Header */}
        <View>
          <Text style={styles.h1}>Alberta Infant Motor Scale — Report</Text>
          <Text style={styles.small}>
            Generated {generatedAt} · No patient identifiers are stored by the
            application.
          </Text>
        </View>

        {/* Assessment context */}
        <View style={styles.card}>
          <View style={[styles.row, { gap: 18 }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>Date of Assessment</Text>
              <Text>
                {demo.assessmentYear || "—"}-
                {String(demo.assessmentMonth || 0).padStart(2, "0")}-
                {String(demo.assessmentDay || 0).padStart(2, "0")}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>Date of Birth</Text>
              <Text>
                {demo.dobYear || "—"}-
                {String(demo.dobMonth || 0).padStart(2, "0")}-
                {String(demo.dobDay || 0).padStart(2, "0")}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>GA at birth</Text>
              <Text>
                {demo.gestationalAgeWeeks
                  ? `${demo.gestationalAgeWeeks} wk`
                  : "—"}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>Sex</Text>
              <Text>{demo.sex ?? "unspecified"}</Text>
            </View>
          </View>
          <View style={[styles.row, { gap: 18, marginTop: 6 }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>Examiner</Text>
              <Text>{demo.examiner?.trim() ? demo.examiner : "—"}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>Place of Assessment</Text>
              <Text>
                {demo.placeOfAssessment?.trim() ? demo.placeOfAssessment : "—"}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>Chronological Age</Text>
              <Text>{formatAge(age.chronological)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>
                Age used for percentile {age.isPreterm ? "(corrected)" : ""}
              </Text>
              <Text>{formatAge(usedAge)}</Text>
            </View>
          </View>
        </View>

        {/* Score table */}
        <Text style={styles.h2}>Subscale scores</Text>
        <View style={[styles.card, { paddingTop: 4 }]}>
          <View style={styles.tableHeader}>
            <Text style={styles.cellSub}>Subscale</Text>
            <Text style={styles.cellNum}>Previous Credited</Text>
            <Text style={styles.cellNum}>Window Credited</Text>
            <Text style={styles.cellNum}>Subscale Score</Text>
          </View>
          {result.subscales.map((s) => (
            <View key={s.subscale} style={styles.tableRow}>
              <Text style={styles.cellSub}>
                {SUBSCALE_INFO[s.subscale].label}
              </Text>
              <Text style={styles.cellNum}>{s.previousCredited}</Text>
              <Text style={styles.cellNum}>
                {s.windowCredited}
                {s.windowSize > 0 ? ` / ${s.windowSize}` : ""}
              </Text>
              <Text style={styles.cellNum}>
                {s.subscaleScore} / {s.subscaleMax}
              </Text>
            </View>
          ))}
        </View>

        {/* Totals */}
        <View style={styles.totalsCard}>
          <View style={styles.totalsRow}>
            <View>
              <Text style={styles.small}>Total AIMS score</Text>
              <Text style={styles.totalsValueXL}>
                {result.totalScore} <Text style={{ fontSize: 12 }}>/58</Text>
              </Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={styles.small}>Percentile rank</Text>
              {result.percentile.percentile === null ? (
                <Text style={[styles.muted, { fontSize: 12 }]}>
                  not computable (age out of range)
                </Text>
              ) : (
                <>
                  <Text style={styles.totalsValueXL}>
                    {result.percentile.percentile}
                    <Text style={{ fontSize: 12 }}>th</Text>
                  </Text>
                  <Text style={styles.small}>
                    Band: {result.percentile.band}
                    {result.percentile.ceiling ? " · near ceiling" : ""}
                  </Text>
                </>
              )}
            </View>
          </View>
          {result.percentile.cutoffFlag && (
            <Text style={[styles.danger, { marginTop: 6, fontSize: 9 }]}>
              Below clinical cutoff
              {result.percentile.cutoffFlag === "below_cutoff_<=4mo"
                ? " (<10th percentile at 4 months corrected age or younger)"
                : " (<5th percentile at 8 months corrected age or older)"}
            </Text>
          )}
        </View>

        {notes ? (
          <View style={styles.card}>
            <Text style={styles.small}>Notes</Text>
            <Text>{notes}</Text>
          </View>
        ) : null}

        {/* Per-item detail */}
        {subscaleOrder.map((sub) => {
          const ss = result.subscales.find((s) => s.subscale === sub);
          if (!ss) return null;
          const items = AIMS_ITEMS.filter((i) => i.subscale === sub).sort(
            (a, b) => a.index - b.index,
          );
          return (
            <View key={sub} break={sub !== "prone"}>
              <Text style={styles.h2}>
                {SUBSCALE_INFO[sub].label} subscale —{" "}
                <Text style={styles.muted}>
                  window{" "}
                  {ss.leastMatureIndex !== null && ss.mostMatureIndex !== null
                    ? `${ss.leastMatureIndex}–${ss.mostMatureIndex}`
                    : "—"}
                </Text>
              </Text>
              <View style={styles.card}>
                {items.map((it) => {
                  const status = observations[it.id] ?? "unset";
                  const below =
                    ss.leastMatureIndex !== null &&
                    it.index < ss.leastMatureIndex;
                  const above =
                    ss.mostMatureIndex !== null &&
                    it.index > ss.mostMatureIndex;
                  const inWin =
                    ss.leastMatureIndex !== null &&
                    ss.mostMatureIndex !== null &&
                    it.index >= ss.leastMatureIndex &&
                    it.index <= ss.mostMatureIndex;
                  let badgeStyle = styles.badgeNotObserved;
                  let badgeText = "not observed";
                  if (below) {
                    badgeStyle = styles.badgeBelowWindow;
                    badgeText = "credited (below window)";
                  } else if (above) {
                    badgeStyle = styles.badgeAboveWindow;
                    badgeText = "above window";
                  } else if (inWin && status === "observed") {
                    badgeStyle = styles.badgeObserved;
                    badgeText = "observed";
                  } else if (inWin && status === "unset") {
                    badgeStyle = styles.badgeNotObserved;
                    badgeText = "unresolved";
                  }
                  const fig = figureSrcFor(it.id);
                  return (
                    <View key={it.id} style={styles.itemRow}>
                      {fig ? (
                        <PdfImage
                          style={styles.itemFigure}
                          src={absoluteFigureUrl(fig)}
                        />
                      ) : (
                        <View style={styles.itemFigureGap} />
                      )}
                      <Text style={styles.itemIdx}>
                        {sub.slice(0, 2).toUpperCase()}
                        {it.index}
                      </Text>
                      <Text style={styles.itemName}>{it.name}</Text>
                      <View style={styles.itemStatus}>
                        <Text style={[styles.badge, badgeStyle]}>
                          {badgeText}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}

        <View style={styles.footer}>
          <Text style={styles.small}>
            AIMS is not a diagnostic test. A single low percentile is not
            evidence of future motor delay; typically developing infants exhibit
            fluctuations over time. Decisions regarding follow-up or
            intervention should integrate medical history, clinical examination,
            and parental concerns.
          </Text>
          <Text style={[styles.small, { marginTop: 4 }]}>
            Norms: Piper, Darrah & Spittle (2022).{" "}
            <Text style={{ fontStyle: "italic" }}>
              Motor Assessment of the Developing Infant — Alberta Infant Motor
              Scale, 2nd Edition.
            </Text>{" "}
            Elsevier (Appendix IV, reevaluated 1-month bins).
          </Text>
        </View>
      </Page>
    </Document>
  );
}
