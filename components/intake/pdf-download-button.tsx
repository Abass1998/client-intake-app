"use client";

import { useState } from "react";
import { pdf, Document, Page, View, Text, StyleSheet } from "@react-pdf/renderer";
import { FileDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { ProjectType, QuestionnaireData } from "@/types/intake";

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    lineHeight: 1.5,
    color: "#0f172a",
    fontFamily: "Helvetica",
  },
  cover: {
    marginBottom: 28,
    paddingBottom: 16,
    borderBottom: "3 solid #10b981",
  },
  coverTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 6,
  },
  coverSub: {
    fontSize: 11,
    color: "#475569",
  },
  divider: {
    height: 1,
    backgroundColor: "#e2e8f0",
    marginVertical: 18,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "bold",
    color: "#0f172a",
    marginBottom: 8,
    marginTop: 6,
  },
  table: {
    width: "100%",
    marginBottom: 4,
  },
  tablerow: {
    flexDirection: "row",
    borderBottomColor: "#e2e8f0",
    borderBottomWidth: 1,
    paddingVertical: 5,
  },
  cellLabel: {
    width: "35%",
    fontWeight: "bold",
    color: "#334155",
  },
  cellValue: {
    width: "65%",
    color: "#475569",
  },
  subHeading: {
    fontSize: 10,
    fontWeight: "bold",
    color: "#0f172a",
    marginTop: 10,
    marginBottom: 4,
  },
  paragraph: {
    marginBottom: 6,
    color: "#475569",
  },
  bullet: {
    flexDirection: "row",
    marginBottom: 3,
  },
  bulletDot: {
    width: 12,
  },
  footer: {
    marginTop: 28,
    fontSize: 8,
    color: "#94a3b8",
    textAlign: "center",
  },
});

type ProjectTypeLabel = Record<ProjectType, string>;

const projectTypeLabels: ProjectTypeLabel = {
  web_design: "Web Design",
  branding: "Branding",
  software_dev: "Software Development",
};

interface BriefData {
  projectName: string;
  clientName: string;
  clientEmail: string;
  clientCompany: string;
  projectType: ProjectType;
  primaryBusinessGoal: string;
  targetAudience: string;
  problemStatement: string;
  competitorLinks: string;
  keyFeatures: string;
  requiredPages: string;
  contentReadiness: string;
  brandingStatus: string;
  preferredTechStack: string;
  budgetRange: string;
  hardDeadline: string;
  additionalNotes: string;
}

function metadataRows(data: BriefData) {
  return [
    ["Project Name", data.projectName || "-"],
    ["Client Name", data.clientName || "-"],
    ["Client Email", data.clientEmail || "-"],
    ["Company", data.clientCompany || "-"],
    ["Project Type", data.projectType ? projectTypeLabels[data.projectType] : "-"],
  ];
}

function bullets(items: string): string[] {
  return items
    .split("\n")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
}

function toSlug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function readField(
  tech: Record<string, unknown>,
  camel: string,
  snake: string,
  shorts: string[]
): string {
  let value: unknown = tech[camel] ?? tech[snake];
  if (value === undefined) {
    for (const key of shorts) {
      if (tech[key] !== undefined) {
        value = tech[key];
        break;
      }
    }
  }
  return typeof value === "string" ? value.trim() : "";
}

function toBriefData(data: QuestionnaireData): BriefData {
  const tech = data.tech_budget_timeline as unknown as Record<string, unknown>;
  return {
    projectName: data.client_info.projectName,
    clientName: data.client_info.clientName,
    clientEmail: data.client_info.clientEmail,
    clientCompany: data.client_info.clientCompany,
    projectType: data.client_info.projectType as ProjectType,
    primaryBusinessGoal: data.goals_and_target.primaryBusinessGoal,
    targetAudience: data.goals_and_target.targetAudience,
    problemStatement: data.goals_and_target.problemStatement,
    competitorLinks: data.goals_and_target.competitorLinks,
    keyFeatures: data.scope_deliverables.keyFeatures,
    requiredPages: data.scope_deliverables.requiredPages,
    contentReadiness: data.scope_deliverables.contentReadiness,
    brandingStatus: data.scope_deliverables.brandingStatus,
    preferredTechStack: readField(tech, "preferredTechStack", "tech_stack", [
      "techStack",
      "tech",
    ]),
    budgetRange: readField(tech, "budgetRange", "budget_range", ["budget"]),
    hardDeadline: readField(tech, "hardDeadline", "hard_deadline", [
      "deadline",
    ]),
    additionalNotes:
      typeof tech.additionalNotes === "string"
        ? tech.additionalNotes
        : typeof tech.additional_notes === "string"
          ? tech.additional_notes
          : "",
  };
}

function BriefDocument({ data }: { data: BriefData }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.cover}>
          <Text style={styles.coverTitle}>Client Brief — {data.projectName}</Text>
          <Text style={styles.coverSub}>
            Project requirements captured during client intake.
          </Text>
        </View>

        <Text style={styles.sectionTitle}>Client Information</Text>
        <View style={styles.table}>
          {metadataRows(data).map(([label, value], i) => (
            <View style={styles.tablerow} key={i}>
              <Text style={styles.cellLabel}>{label}</Text>
              <Text style={styles.cellValue}>{value}</Text>
            </View>
          ))}
        </View>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Goals &amp; Target Audience</Text>
        <Text style={styles.subHeading}>Primary Business Goal</Text>
        <Text style={styles.paragraph}>{data.primaryBusinessGoal}</Text>
        <Text style={styles.subHeading}>Target Audience</Text>
        <Text style={styles.paragraph}>{data.targetAudience}</Text>
        <Text style={styles.subHeading}>Problem Statement</Text>
        <Text style={styles.paragraph}>{data.problemStatement}</Text>
        {data.competitorLinks && (
          <View>
            <Text style={styles.subHeading}>Competitor References</Text>
            <Text style={styles.paragraph}>{data.competitorLinks}</Text>
          </View>
        )}

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Scope &amp; Deliverables</Text>
        <Text style={styles.subHeading}>Key Features</Text>
        {bullets(data.keyFeatures).map((item, i) => (
          <View style={styles.bullet} key={i}>
            <Text style={styles.bulletDot}>•</Text>
            <Text style={{ flex: 1 }}>{item}</Text>
          </View>
        ))}
        <Text style={styles.subHeading}>Required Pages / Screens</Text>
        {bullets(data.requiredPages).map((item, i) => (
          <View style={styles.bullet} key={i}>
            <Text style={styles.bulletDot}>•</Text>
            <Text style={{ flex: 1 }}>{item}</Text>
          </View>
        ))}
        <Text style={styles.subHeading}>Content Readiness</Text>
        <Text style={styles.paragraph}>{data.contentReadiness || "-"}</Text>
        <Text style={styles.subHeading}>Branding Status</Text>
        <Text style={styles.paragraph}>{data.brandingStatus}</Text>

        <View style={styles.divider} />

        <Text style={styles.sectionTitle}>Tech, Budget &amp; Timeline</Text>
        <View style={styles.table}>
          {[
            ["Preferred Tech Stack", data.preferredTechStack],
            ["Estimated Budget Range", data.budgetRange],
            ["Hard Deadline", data.hardDeadline],
          ].map(([label, value], i) => (
            <View style={styles.tablerow} key={i}>
              <Text style={styles.cellLabel}>{label}</Text>
              <Text style={styles.cellValue}>{value || "-"}</Text>
            </View>
          ))}
        </View>
        {data.additionalNotes && (
          <>
            <Text style={styles.subHeading}>Additional Notes</Text>
            <Text style={styles.paragraph}>{data.additionalNotes}</Text>
          </>
        )}

        <Text style={styles.footer}>
          Generated by Client Intake &amp; Brief Generator
        </Text>
      </Page>
    </Document>
  );
}

interface PdfDownloadButtonProps {
  data: Readonly<QuestionnaireData>;
  fileName?: string;
  variant?: "primary" | "secondary";
}

export function PdfDownloadButton({
  data,
  fileName,
  variant = "secondary",
}: PdfDownloadButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleDownload() {
    setLoading(true);
    try {
      const blob = await pdf(
        <BriefDocument data={toBriefData(data)} />
      ).toBlob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${(fileName ?? toSlug(data.client_info.projectName)) || "brief"}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success("PDF downloaded.");
    } catch {
      toast.error("Failed to generate the PDF.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button variant={variant} onClick={() => void handleDownload()} disabled={loading}>
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : (
        <FileDown className="h-4 w-4" />
      )}
      {loading ? "Preparing..." : "Download PDF"}
    </Button>
  );
}