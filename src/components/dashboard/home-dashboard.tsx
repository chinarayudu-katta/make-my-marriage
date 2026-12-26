import type { ReactNode } from "react";
import { LogoutButton } from "@/components/auth/logout-button";
import {
  demoActivity,
  demoEvents,
  demoTasks,
  demoWedding,
} from "./dashboard-data";

type IconName = "overview" | "calendar" | "guests" | "budget" | "vendors" | "check" | "arrow" | "pin" | "clock" | "spark" | "activity" | "bell";

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  const paths: Record<IconName, ReactNode> = {
    overview: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></>,
    guests: <><path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20" /><circle cx="10" cy="8" r="3.5" /><path d="M16 11a3.5 3.5 0 0 0 0-6.8M20 20v-1.5a3.5 3.5 0 0 0-2.5-3.35" /></>,
    budget: <><rect x="3" y="5" width="18" height="15" rx="2" /><path d="M3 9h18M7 5V3h10v2" /><path d="M15.5 14.5h2" /></>,
    vendors: <><path d="M3 20h18M5 20V8l7-4 7 4v12M9 20v-6h6v6M8 10h.01M16 10h.01" /></>,
    check: <path d="m5 12.5 4.2 4.2L19 7" />,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z" /><path d="m19 15 .8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15Z" /></>,
    activity: <><path d="M3 12h4l2.2-6 4.1 12 2.2-6H21" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
  };

  return <svg {...common}>{paths[name]}</svg>;
}

function daysUntil(date: Date) {
  const today = new Date();
  const todayAtMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.max(0, Math.ceil((date.getTime() - todayAtMidnight.getTime()) / 86_400_000));
}

export function HomeDashboard() {
  const countdown = daysUntil(demoWedding.date);
  const guestPercent = Math.round((demoWedding.guestCount / demoWedding.guestCapacity) * 100);
  const taskPercent = Math.round((demoWedding.taskCount / demoWedding.taskTotal) * 100);

  return (
    <main className="dashboard-shell" id="overview">
      <aside className="sidebar">
        <a className="brand" href="#overview" aria-label="MakeMyMarriage overview">
          <span className="brand-mark" aria-hidden="true">m</span>
          <span className="brand-name">MakeMyMarriage</span>
        </a>

        <div className="workspace-switcher">
          <span className="workspace-avatar">M<span>&</span>A</span>
          <span className="workspace-copy"><strong>Meera & Aarav</strong><small>Wedding workspace</small></span>
          <span className="switch-chevron" aria-hidden="true">⌄</span>
        </div>

        <p className="nav-label">WORKSPACE</p>
        <nav className="side-nav" aria-label="Wedding workspace">
          <a className="nav-item active" href="#overview"><Icon name="overview" />Overview</a>
          <a className="nav-item" href="#events"><Icon name="calendar" />Events<span className="nav-count">4</span></a>
          <a className="nav-item" href="#guests"><Icon name="guests" />Guests<span className="nav-count">184</span></a>
          <a className="nav-item" href="#budget"><Icon name="budget" />Budget</a>
          <a className="nav-item" href="#vendors"><Icon name="vendors" />Vendors</a>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help"><span className="help-icon">?</span><span><strong>Need a hand?</strong><small>Your planning guide is here.</small></span><Icon name="arrow" size={16} /></div>
          <div className="profile-row"><div className="profile-avatar">MA</div><span><strong>Meera & Aarav</strong><small>Workspace admins</small></span><span className="profile-menu">···</span></div>
        </div>
      </aside>

      <section className="dashboard-main">
        <header className="topbar">
          <div className="breadcrumb"><span>Workspace</span><span className="breadcrumb-slash">/</span><strong>Overview</strong></div>
          <div className="topbar-actions"><span className="demo-pill"><span className="demo-dot" />DEMO WORKSPACE · SAMPLE DATA</span><button className="icon-button" type="button" aria-label="Notifications"><span className="notification-dot" /><Icon name="bell" size={18} /></button><LogoutButton /><div className="top-avatar">MA</div></div>
        </header>

        <div className="content-wrap">
          <section className="welcome-row" aria-labelledby="welcome-title">
            <div><p className="eyebrow">YOUR WEDDING WORKSPACE</p><h1 id="welcome-title">Good morning, Meera & Aarav <span className="wave">✦</span></h1><p className="welcome-subtitle">Here’s a little look at everything coming together.</p></div>
            <a className="quiet-link" href="#events">View your schedule <Icon name="arrow" size={17} /></a>
          </section>

          <section className="wedding-banner" aria-label="Wedding date and location">
            <div className="banner-pattern" aria-hidden="true" />
            <div className="banner-copy"><span className="banner-kicker">THE CELEBRATION OF</span><h2>Meera <i>&</i> Aarav</h2><div className="banner-meta"><span><Icon name="calendar" size={16} />{demoWedding.dateLabel}</span><span><Icon name="pin" size={16} />{demoWedding.city}</span></div></div>
            <div className="countdown"><span className="countdown-flower" aria-hidden="true">✳</span><strong>{countdown}</strong><span>days to go</span></div>
            <span className="banner-demo-note">Sample wedding</span>
          </section>

          <section className="summary-grid" aria-label="Wedding planning summary">
            <article className="summary-card" id="guests"><div className="summary-top"><span className="metric-icon mint"><Icon name="guests" /></span><span className="metric-label">GUESTS CONFIRMED</span><span className="metric-menu">···</span></div><div className="metric-number">{demoWedding.guestCount}<span> / {demoWedding.guestCapacity}</span></div><div className="progress-track"><span style={{ width: `${guestPercent}%` }} /></div><p className="metric-foot"><strong>{guestPercent}%</strong> of your guest list confirmed</p></article>
            <article className="summary-card" id="budget"><div className="summary-top"><span className="metric-icon sand"><Icon name="budget" /></span><span className="metric-label">BUDGET PLANNED</span><span className="metric-menu">···</span></div><div className="metric-number metric-money">{demoWedding.budgetSpent}<span> / {demoWedding.budgetTotal}</span></div><div className="budget-line"><span><i />Allocated</span><strong>{demoWedding.budgetRemaining}</strong></div><div className="progress-track budget-progress"><span style={{ width: "81%" }} /></div></article>
            <article className="summary-card" id="vendors"><div className="summary-top"><span className="metric-icon rose"><Icon name="vendors" /></span><span className="metric-label">VENDOR PAYMENTS</span><span className="metric-menu">···</span></div><div className="metric-number metric-money">{demoWedding.vendorPaid}<span> / {demoWedding.vendorTotal}</span></div><div className="vendor-payment-caption"><span className="payment-mark">↗</span><span>Paid toward booked vendors</span></div><div className="progress-track vendor-progress"><span style={{ width: "67%" }} /></div></article>
            <article className="summary-card"><div className="summary-top"><span className="metric-icon blue"><Icon name="check" /></span><span className="metric-label">TASKS COMPLETED</span><span className="metric-menu">···</span></div><div className="metric-number">{demoWedding.taskCount}<span> / {demoWedding.taskTotal}</span></div><div className="progress-track task-progress"><span style={{ width: `${taskPercent}%` }} /></div><p className="metric-foot"><strong>{taskPercent}%</strong> of your planning checklist</p></article>
          </section>

          <div className="dashboard-columns">
            <section className="panel events-panel" id="events" aria-labelledby="events-title">
              <div className="panel-heading"><div><p className="eyebrow">THE DAYS AHEAD</p><h2 id="events-title">Upcoming celebrations</h2></div><a className="text-link" href="#events-list">See all events <Icon name="arrow" size={16} /></a></div>
              <p className="panel-description">Your wedding week, taking shape one beautiful moment at a time.</p>
              <div className="event-list" id="events-list">{demoEvents.map((event, index) => <article className="event-row" key={event.name}><div className={`event-date ${index === 3 ? "event-date-highlight" : ""}`}><strong>{event.date.split(" ")[1]}</strong><span>{event.date.split(" ")[0]}</span></div><div className="event-details"><div className="event-title-row"><h3>{event.name}</h3><span className={`event-status ${event.status === "Confirmed" ? "confirmed" : "planning"}`}><i />{event.status}</span></div><p><span><Icon name="clock" size={14} />{event.time}</span><span><Icon name="pin" size={14} />{event.place}</span><span className="event-guests"><Icon name="guests" size={14} />{event.guests}</span></p></div><span className="event-arrow" aria-hidden="true">›</span></article>)}</div>
              <div className="events-footer"><span><Icon name="spark" size={16} />A lovely week is coming together.</span><a href="#tasks">See planning checklist <Icon name="arrow" size={15} /></a></div>
            </section>

            <section className="panel tasks-panel" id="tasks" aria-labelledby="tasks-title">
              <div className="panel-heading"><div><p className="eyebrow">ONE STEP AT A TIME</p><h2 id="tasks-title">Planning checklist</h2></div><button className="more-button" type="button" aria-label="More checklist options">···</button></div>
              <div className="task-progress-row"><div className="task-ring" style={{ background: `conic-gradient(#708b79 0 ${taskPercent}%, #e5e9e3 ${taskPercent}% 100%)` }}><span>{taskPercent}<small>%</small></span></div><div><strong>{demoWedding.taskCount} of {demoWedding.taskTotal} tasks done</strong><p>Every detail is finding its place.</p></div></div>
              <div className="task-list">{demoTasks.map((task) => <article className="task-row" key={task.title}><span className={`task-check ${task.status === "Done" ? "is-done" : ""}`}>{task.status === "Done" && <Icon name="check" size={14} />}</span><span className="task-copy"><strong className={task.status === "Done" ? "task-done" : ""}>{task.title}</strong><small>{task.detail}</small></span><span className={`task-tag ${task.status.toLowerCase().replace(" ", "-")}`}>{task.status}</span></article>)}</div>
              <a className="checklist-link" href="#tasks">Open full checklist <Icon name="arrow" size={16} /></a>
            </section>
          </div>

          <section className="panel activity-panel" aria-labelledby="activity-title">
            <div className="panel-heading"><div><p className="eyebrow">A LITTLE PROGRESS, EVERY DAY</p><h2 id="activity-title">Recent activity</h2></div><span className="activity-note"><Icon name="activity" size={16} />Activity preview · sample data</span></div>
            <div className="activity-list">{demoActivity.map((item) => <article className="activity-item" key={item.title}><span className={`activity-avatar ${item.tone}`}>{item.initials}</span><div><strong>{item.title}</strong><p>{item.detail}</p></div><span className="activity-chevron">›</span></article>)}</div>
          </section>

          <footer className="page-footer"><span>Made for the moments that matter.</span><span>MakeMyMarriage <i>·</i> Wedding planning, together.</span></footer>
        </div>
      </section>
    </main>
  );
}
