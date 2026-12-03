import Link from "next/link";
import { Editable } from "@/components/edit/Editable";
import { Icon } from "@/components/ui/Icon";
import { Photo } from "@/components/ui/Photo";
import type { AchievementSummary } from "@/lib/types";

export function ActionCard({
  achievement,
  ctaLabel,
}: {
  achievement: AchievementSummary;
  /** `layout.ui.achievement_card_cta` */
  ctaLabel: string;
}) {
  return (
    <Link href={`/actions/${achievement.slug}`} className="action-card">
      <div className="action-card-media">
        {achievement.cover ? (
          <Photo media={achievement.cover} sizes="(min-width: 960px) 50vw, 100vw" parallax={0} decorative />
        ) : null}
      </div>
      <div className="action-card-body">
        <div className="action-card-top">
          <span className="tag">{achievement.category.name}</span>
          {achievement.period_label ? (
            <span className="action-card-period">{achievement.period_label}</span>
          ) : null}
        </div>
        <h3>{achievement.title}</h3>
        <p>{achievement.excerpt}</p>
        <Editable
          className="text-link"
          k="layout.ui.achievement_card_cta"
          value={ctaLabel}
          after={<Icon name="arrowUpRight" className="text-link-icon" strokeWidth={2.2} />}
        />
      </div>
    </Link>
  );
}
