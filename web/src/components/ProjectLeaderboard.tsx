import type { RoundProject } from "../domain/presets";
import { formatGnotFromUgnot } from "../domain/formatGnot";

export interface ProjectComparisonRow {
  project: RoundProject;
  standardMatchedUgnot: bigint;
  pairwiseMatchedUgnot: bigint;
}

interface ProjectLeaderboardProps {
  rows: ProjectComparisonRow[];
  roundStatus: string;
  onFundProject: (project: RoundProject) => void;
}

export function ProjectLeaderboard({ rows, roundStatus, onFundProject }: ProjectLeaderboardProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#E2E8F0] bg-[#FFFFFF]">
      <table className="w-full min-w-[680px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
            <th className="px-4 py-3">Project</th>
            <th className="px-4 py-3 text-right">Donors</th>
            <th className="px-4 py-3 text-right">Direct (GNOT)</th>
            <th className="px-4 py-3 text-right">Standard QF</th>
            <th className="px-4 py-3 text-right">Pairwise QF</th>
            <th className="px-4 py-3 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E2E8F0]">
          {rows.map(({ project, standardMatchedUgnot, pairwiseMatchedUgnot }) => {
            const penalized = standardMatchedUgnot > 0n && pairwiseMatchedUgnot * 2n < standardMatchedUgnot;
            return (
              <tr key={project.id} className="hover:bg-[#F8FAFC]">
                <td className="px-4 py-3.5">
                  <div className="font-semibold text-[#0F172A]">{project.title}</div>
                  <div className="mt-0.5 text-xs text-[#64748B]">{project.summary}</div>
                </td>
                <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[#334155]">
                  {project.uniqueDonors}
                </td>
                <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[#334155]">
                  {formatGnotFromUgnot(project.directTotal)}
                </td>
                <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[#64748B]">
                  {formatGnotFromUgnot(standardMatchedUgnot)}
                </td>
                <td className="px-4 py-3.5 text-right font-mono font-bold tabular-nums">
                  <span className={penalized ? "text-[#B45309]" : "text-[#0E7C66]"}>
                    {formatGnotFromUgnot(pairwiseMatchedUgnot)}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-right">
                  {project.approved && roundStatus === "Open" ? (
                    <button
                      type="button"
                      onClick={() => onFundProject(project)}
                      className="min-h-[36px] rounded-lg bg-[#0E7C66] px-3 py-1.5 text-xs font-semibold text-white transition-transform duration-150 hover:bg-[#0B6654] active:scale-[0.96]"
                    >
                      Fund project
                    </button>
                  ) : (
                    <span className="text-xs text-[#64748B]">
                      {project.claimed ? "Claimed" : project.approved ? roundStatus : "Pending"}
                    </span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
