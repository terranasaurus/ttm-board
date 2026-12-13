import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";

import type { ClinicalAge } from "../clinical/age";
import type { PatientDemographics } from "../clinical/patient";
import type { HineInterpretation, HineResponses, HineResult } from "./lib";
import { formatAge } from "../clinical/age";
import {
  HINE_ITEMS,
  isAsymmetric,
  itemScore,
  SECTION_INFO,
  SECTION_ORDER,
} from "./lib";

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
  cellSec: { width: "55%" },
  cellNum: { width: "22.5%", textAlign: "right" },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 2,
    borderBottomWidth: 0.5,
    borderBottomColor: "#f1f5f9",
  },
  itemName: { flex: 1 },
  itemScore: { width: 40, textAlign: "right", fontFamily: "Helvetica-Bold" },
  itemAsym: { width: 90, textAlign: "right", fontSize: 8, color: "#b45309" },
  totalsCard: {
    borderWidth: 1,
    borderColor: "#0f172a",
    borderRadius: 4,
    padding: 10,
    marginVertical: 8,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  totalsValueXL: { fontSize: 24, fontFamily: "Helvetica-Bold" },
  footer: {
    marginTop: 14,
    paddingTop: 6,
    borderTopWidth: 0.5,
    borderTopColor: "#cbd5e1",
  },
});

interface Props {
  demo: PatientDemographics;
  age: ClinicalAge;
  responses: HineResponses;
  result: HineResult;
  interpretation: HineInterpretation;
  generatedAt: string;
  notes?: string;
}

export function HineReportPDF({
  demo,
  age,
  responses,
  result,
  interpretation,
  generatedAt,
  notes,
}: Props) {
  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        <View>
          <Text style={styles.h1}>
            Hammersmith Infant Neurological Examination — Report
          </Text>
          <Text style={styles.small}>Generated {generatedAt}</Text>
        </View>

        <View style={styles.card}>
          <View style={[styles.row, { gap: 18 }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>Patient</Text>
              <Text>{demo.patientName || "—"}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>Date of birth</Text>
              <Text>{demo.dob || "—"}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>Date of assessment</Text>
              <Text>{demo.assessmentDate || "—"}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>GA at birth</Text>
              <Text>
                {demo.gestationalAgeWeeks
                  ? `${demo.gestationalAgeWeeks} wk`
                  : "—"}
              </Text>
            </View>
          </View>
          <View style={[styles.row, { gap: 18, marginTop: 6 }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>Chronological age</Text>
              <Text>{age.ready ? formatAge(age.chronological) : "—"}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>
                Corrected age {age.isPreterm ? "" : "(n/a)"}
              </Text>
              <Text>
                {age.ready && age.isPreterm ? formatAge(age.corrected) : "—"}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>Examiner</Text>
              <Text>{demo.examiner || "—"}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.small}>Setting</Text>
              <Text>{demo.setting || "—"}</Text>
            </View>
          </View>
        </View>

        {/* Section scores */}
        <Text style={styles.h2}>Section scores</Text>
        <View style={[styles.card, { paddingTop: 4 }]}>
          <View style={styles.tableHeader}>
            <Text style={styles.cellSec}>Section</Text>
            <Text style={styles.cellNum}>Items scored</Text>
            <Text style={styles.cellNum}>Score</Text>
          </View>
          {result.sections.map((s) => (
            <View key={s.section} style={styles.tableRow}>
              <Text style={styles.cellSec}>{s.label}</Text>
              <Text style={styles.cellNum}>
                {s.itemsScored}/{s.itemsTotal}
              </Text>
              <Text style={styles.cellNum}>
                {s.score} / {s.max}
              </Text>
            </View>
          ))}
        </View>

        {/* Totals + interpretation */}
        <View style={styles.totalsCard}>
          <View>
            <Text style={styles.small}>Global score</Text>
            <Text style={styles.totalsValueXL}>
              {result.globalScore} <Text style={{ fontSize: 12 }}>/78</Text>
            </Text>
            <Text style={styles.small}>
              {result.itemsScored}/{result.itemsTotal} items ·{" "}
              {result.asymmetryCount} asymmetries
            </Text>
          </View>
          <View style={{ alignItems: "flex-end", maxWidth: "60%" }}>
            <Text style={styles.small}>
              Interpretation (decision support only)
            </Text>
            <Text style={{ fontFamily: "Helvetica-Bold", marginTop: 2 }}>
              {interpretation.headline}
            </Text>
            <Text style={[styles.small, { textAlign: "right", marginTop: 2 }]}>
              {interpretation.optimality}
            </Text>
          </View>
        </View>

        {interpretation.notes.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.small}>Outcome-prediction notes</Text>
            {interpretation.notes.map((n, i) => (
              <Text key={i} style={{ marginTop: 2 }}>
                • {n}
              </Text>
            ))}
          </View>
        )}

        {notes ? (
          <View style={styles.card}>
            <Text style={styles.small}>Comments</Text>
            <Text>{notes}</Text>
          </View>
        ) : null}

        {/* Per-item detail */}
        {SECTION_ORDER.map((sec) => {
          const items = HINE_ITEMS.filter((i) => i.section === sec);
          return (
            <View key={sec} wrap={false}>
              <Text style={styles.h2}>
                {SECTION_INFO[sec].label}{" "}
                <Text style={styles.muted}>(max {SECTION_INFO[sec].max})</Text>
              </Text>
              <View style={styles.card}>
                {items.map((it) => {
                  const v = responses[it.id];
                  const s = itemScore(v);
                  const asym = isAsymmetric(v);
                  return (
                    <View key={it.id} style={styles.itemRow}>
                      <Text style={styles.itemName}>{it.name}</Text>
                      <Text style={styles.itemAsym}>
                        {asym ? `L${v?.left} / R${v?.right}` : ""}
                        {v?.comment ? ` ${v.comment}` : ""}
                      </Text>
                      <Text style={styles.itemScore}>{s ?? "—"}</Text>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}

        <View style={styles.footer}>
          <Text style={styles.small}>
            The HINE is not a diagnostic test. Scores must be integrated with
            medical history, brain imaging, the pattern of findings and clinical
            judgement. Outcome prediction in preterm infants uses corrected age
            and is never 100% certain.
          </Text>
          <Text style={[styles.small, { marginTop: 4 }]}>
            Reference: Haataja L et al. J Pediatr 1999;135:153-61; Mac Keith
            Press HINE proforma & guidance (June 2025). Content and scoring
            system are not to be changed.
          </Text>
        </View>
      </Page>
    </Document>
  );
}
