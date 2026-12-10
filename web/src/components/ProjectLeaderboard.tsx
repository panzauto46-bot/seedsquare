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
  showComparison: boolean;
  onFundProject: (project: RoundProject) => void;
}

export function ProjectLeaderboard({
  rows,
  roundStatus,
  showComparison,
  onFundProject,
}: ProjectLeaderboardProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[#E4E4E7] bg-[#FFFFFF]">
      <table className="w-full min-w-[620px] border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-xs font-semibold text-[#52525B]">
            <th className="px-5 py-3.5">Project</th>
            <th className="px-4 py-3.5 text-right">Supporters</th>
            <th className="px-4 py-3.5 text-right">Donated</th>
            {showComparison && <th className="px-4 py-3.5 text-right">Standard QF</th>}
            <th className="px-4 py-3.5 text-right">Community match</th>
            <th className="px-5 py-3.5 text-right">Action</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E4E4E7]">
          {rows.map(({ project, standardMatchedUgnot, pairwiseMatchedUgnot }) => {
            const penalized = standardMatchedUgnot > 0n && pairwiseMatchedUgnot * 2n < standardMatchedUgnot;
            return (
              <tr key={project.id} className="transition-colors duration-150 hover:bg-[#FAFAFA]">
                <td className="px-5 py-4">
                  <div className="font-semibold text-[#09090B]">{project.title}</div>
                  <div className="mt-0.5 text-xs text-[#71717A]">{project.summary}</div>
                </td>
                <td className="font-mono-num px-4 py-4 text-right text-[#3F3F46]">
                  {project.uniqueDonors}
                </td>
                <td className="font-mono-num px-4 py-4 text-right text-[#3F3F46]">
                  {formatGnotFromUgnot(project.directTotal, 1)} GNOT
                </td>
                {showComparison && (
                  <td className="font-mono-num px-4 py-4 text-right text-[#71717A]">
                    {formatGnotFromUgnot(standardMatchedUgnot, 1)} GNOT
                  </td>
                )}
                <td className="font-mono-num px-4 py-4 text-right font-bold">
                  <span className={penalized ? "text-[#71717A]" : "text-[#09090B]"}>
                    {formatGnotFromUgnot(pairwiseMatchedUgnot, 1)} GNOT
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  {project.approved && roundStatus === "Open" ? (
                    <button
                      type="button"
                      onClick={() => onFundProject(project)}
                      className="min-h-[36px] rounded-full bg-[#09090B] px-4 py-1.5 text-xs font-semibold text-white transition-transform duration-150 hover:bg-[#27272A] active:scale-[0.96]"
                    >
                      Support
                    </button>
                  ) : (
                    <span className="text-xs text-[#71717A]">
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
