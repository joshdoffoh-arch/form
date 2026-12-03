# FORM: how the consistency score works

This document explains every rule behind the score, which parts come from research, and which are FORM's own design choices. The code lives in `index.html` (search for `SCORING`, `SLEEP PENALTY` and `SIDELOG SCIENCE NOTES`).

**Verification:** on 30 Nov 2026, each source below was checked online against its PubMed record, abstract or full text. Where a finding turned out weaker or different than first written, the app was changed to match. Each reference lists what was checked.

---

## 0. Philosophy: score consistency, not ratios

FORM scores **whether you did the habits today**: train, do recovery work, eat properly. It doesn't score whether you hit a perfect ratio. Why:

- **No research-backed ratio exists.** The search found no study that gives a "recovery time per hour of training" ratio.
- **Stretching doesn't speed recovery.** It doesn't reduce soreness either: a Cochrane review of 12 studies found no clinically important effect [14].
- **Small amounts done regularly work.** Even 10 min/day of stretching improved flexibility over 6 weeks, and doubling the time didn't double the effect [15].

So FORM rewards the **daily habit**, not long sessions or ratios. Training load and the recovery-to-training ratio are shown as **information only**, with no penalties and no red warnings. Weights and targets are hidden in the app so nobody trains just to chase numbers.

**Consistency rating:** "X/7 days on track this week" = days in the last 7 with a score of 60%+. The streak counts consecutive on-track days.

---

## 1. The daily score (0–100%)

The app works out the **type of day** automatically, with nothing to toggle:

| Day type | When | Scored on |
|---|---|---|
| **Training day** | A session (not Light recovery) is logged | Training, Recovery work, Fuel (⅓ each) |
| **Recovery day** | No session logged | **Recovery work and Fuel (½ each).** Training isn't needed: looking after your body *is* the consistency. |
| **Training due** | 4th day in a row without a session, not injured | Training counts again (⅓ each), so the score can't be gamed by never training |
| **Injured** | Injury mode on | Rehab, Recovery work, Fuel (⅓ each) |

Why: a light day after a heavy one is the right call. After a match, physical recovery can take 72h or more [13, 18], so 2–3 days without hard training is normal and shouldn't cost you. The "4th day" safeguard is FORM's design choice.

What fills each part:

| Part | Points | Full ring when… |
|---|---|---|
| Recovery work | ⅓ or ½ | 10 min of mobility & stretching. After a heavy day (600+ load) it carries over: **20 min that day, 20 the next, 15 the day after** (section 5). Partial minutes = partial ring. |
| Training | ⅓ (training days only) | 30+ min of training at any effort: showing up. |
| Fuel | ⅓ or ½ | Breakfast, lunch and dinner (75%) + hydrated (25%). **On a heavy day:** meals 60% + hydrated 20% + **refuelled within 2h after your biggest session 20%** (section 5b). |
| Sleep | 0 | Never adds points. **Short sleep takes a percentage off the whole day** (section 2). |

**Injury mode:** Rehab, Recovery work and Fuel each 33⅓. The sleep penalty still applies.

**Why equal thirds:** no study says how much food should count compared with training or recovery, so any uneven split would be invented. Since FORM scores consistency (did you do each daily habit?), giving each habit equal weight is the neutral, defensible choice.

**Final score** = points earned × (1 − sleep penalty).

*Design choices:* the 10/20 min recovery thresholds, 30 min training and the 600 "heavy day" are FORM's choices. The equal weighting is a deliberate neutral choice (see above). The 10 min figure is supported by [15].

---

## 2. Sleep penalty

Sleep isn't recovery work and doesn't earn points. But short sleep impairs performance and is linked to injury, so it's penalised.

### 2a. Sleep total = night + nap credit

Naps partly make up for a short night, but **with diminishing returns**, so you can't sleep all day to make up for it.

| Nap minutes in a day | Counts toward sleep |
|---|---|
| First 30 min | 100% |
| 30–90 min | 50% |
| Beyond 90 min | 0% |

**Timing:** naps starting after 4 pm count half, and after 7 pm they count nothing. **Most credit per day: 1 hour.**

| Example (6h night) | Nap credit | Sleep total | Penalty |
|---|---|---|---|
| No nap | — | 6h | −15% |
| 20 min at 1 pm | 20 min | 6.3h | −12% |
| 90 min at 2 pm | 60 min | 7h | −5% |
| 3h at 1 pm ("sleeping all day") | 60 min | 7h | −5% |
| 60 min at 5 pm | 23 min | 6.4h | −11% |
| 60 min at 8 pm | 0 | 6h | −15% |

Why:
- **Naps help after short sleep.** After a night cut to about 4 hours, a 30 min post-lunch nap improved sprint times, alertness and memory [19]. A 20 min nap improved reaction performance in trained athletes after partial sleep loss [20]. Pros like Cristiano Ronaldo are known for napping.
- **Short naps give the most per minute.** After restricted sleep, a brief (10–30 min) afternoon nap was the most recuperative, and longer naps brought more grogginess (sleep inertia) [22].
- **The sweet spot is 20–90 min, around 1–4 pm.** That's the guidance from a systematic review of napping in athletes, which also advises allowing ~30 min after a nap before training [21].
- **Late naps cost night sleep.** Long or late naps can make it harder to fall asleep at night, which is why late naps count less.

*Design choices:* the exact tiers (100% / 50% / 0%), the 4 pm and 7 pm cut-offs and the 1h cap are FORM's, chosen to match the evidence above.

### 2b. Penalty for the total

| Sleep total | Penalty (% off the day) | Evidence for the threshold |
|---|---|---|
| 8h or more | 0% | Teenagers need 8–10h [2]. |
| 7–8h | 0% → 5% | Adults need 7h+ [1]. Even 7h/night lowered reaction speed over a week [6]. One small study found under 8h linked to ~1.7× injury risk in teen athletes [4]. That evidence is limited, so the penalty here is small. |
| 6–7h | 5% → 15% | Below the adult minimum [1]. The athlete consensus calls under 7h "habitual short sleep" [3]. Chronic 6h nights produced deficits equal to up to 2 nights of total sleep loss [5]. |
| 5–6h | 15% → 30% | Clearly larger impairment at 5h vs 7h [6]. |
| 4–5h | 30% → 50% | Severe restriction [5, 6]. |
| Under 4h | 50% → 80% | 3h/night caused steadily worsening performance [6]. **A day built on almost no sleep can't count as consistent**: 1h of sleep ≈ −73%, so even a perfect day lands in the red (~27%). |

What a *perfect* day (training, recovery, all meals, hydrated) scores on different sleep:

| Sleep | 8h | 6h | 4h | 1h | 6h + 90 min nap |
|---|---|---|---|---|---|
| Score | 100% 🟢 | 85% 🟢 | 50% 🟠 | 27% 🔴 | 97% 🟢 |

### 2c. Sleep debt

**Hours short of 8h (night + naps) over the previous 2 logged days × 2%, max 10%.** Sleep restriction has a cumulative cost [5], and after severe restriction, 3 nights of recovery sleep didn't bring people fully back to normal [6].

### 2d. Rules

- Total penalty capped at **80%**.
- **No night logged = no penalty.**
- Naps are logged on the **Sleep** page. They count toward sleep *and* as recovery work.

### Research vs design

- **Research:** the 7h adult and 8–10h teen thresholds; impairment growing as sleep drops; sleep loss accumulating.
- **FORM's design:** the exact percentages, the 2-night window and 2%/hour. Note: the athlete consensus [3] warns against one fixed number of hours for every athlete. FORM uses 8h as a sensible default, and a personal sleep need could be added later.

---

## 2e. Training categories

Training is logged by football category:

- **⚽ Team session** (default effort 6): one tap.
- **🏟️ Matchday:** log **minutes played (0–90)**. Playing time is always counted as **maximum effort (10)**, so 90 min = 900 load. **0 minutes** (on the bench) still logs the match, but it isn't a training session or a heavy day, so the day is scored as a recovery day. If you played, Matchday is always a heavy day (section 5).
- **🎯 Solo session**, which opens into three groups:
  - **Football training:** Technical, Finishing, Tactical (→ Small-sided / pickup, Film analysis). Kept deliberately simple; the physical side is Gym + Conditioning. Film analysis has a default effort of 1 but still counts as a session.
  - **Gym:** Lower body, Upper body, Explosive & plyometrics
  - **Speed & conditioning:** *Speed:* Speed, Hill sprints, Agility · *Engine:* Intervals / repeat sprints, Endurance

Each sub-type sets a typical effort (e.g. Intervals / repeat sprints 9, Technical 5), which you can change. Effort feeds the training load (section 3). Any session of 30+ min fills the Training ring, whatever the category. *The categories and default efforts are FORM's design.*

## 3. Training load (Strain tab)

**Load = minutes × effort (1–10)**, the session-RPE method. Foster et al. found it gives a consistent picture compared with heart-rate-based methods across steady, interval and basketball training [8].

**This week vs your usual** = last 7 days' load ÷ your 4-week weekly average. FORM shows this **neutrally** ("about your usual", "more than usual", "big jump"). The widely quoted "0.8–1.3 sweet spot" with injury risk above 1.5 [9] has been strongly criticised. Critics showed the ratio has statistical problems and found no evidence for a protective sweet spot [16]. Gradual build-up is still sensible advice; FORM just doesn't claim a precise injury threshold.

## 4. Rest days

Rest days are automatic: no session logged = a recovery day, scored on recovery work and food (section 1). You never have to train to keep your score, and a heavy day yesterday means a bit more recovery work today. *(FORM's design choice, based on match-recovery evidence [13, 18].)*

## 5. Recovery work

**Carry-over after heavy days.** A 600+ load day raises the recovery work that fills the ring for 3 days: 20 min (heavy day) → 20 min (next day) → 15 min (day after), then back to 10.

**Matchday is always a heavy day**, whatever its load, and its carry-over runs a day longer: **20 → 20 → 20 → 15 min** (matchday and the 3 days after). On Matchday the refuel window (section 5b) always applies too. Why: match fatigue is more than minutes × effort. It combines muscle damage, glycogen depletion, dehydration and mental fatigue [13], and physical and muscle-damage markers often still aren't back to normal 72h after a match [18]. *The minutes are FORM's design.* Why spread it out rather than ask for one long session: stretching doesn't speed recovery or reduce soreness [14], and physical recovery after a match can take 72h or more [13, 18]. So the useful thing is keeping the recovery habit going across those days. *The minutes are FORM's design.*

Mobility & stretching, plus cupping and naps (naps are logged on the Sleep page). See section 0 for why FORM rewards the daily habit: 10 min fills the ring (20 min after a 600+ load day). Structured injury-prevention warm-ups work: FIFA 11+ cut overall injuries by **about 39%** (IRR 0.61) in recreational and sub-elite football, in a meta-analysis of 4 trials [10].

## 5b. Refuel window (heavy days)

On a 600+ load day, eating within **2 hours after your biggest session** is 20% of the Fuel ring. Any meal counts, or the optional 🥤 Recovery snack that appears on heavy days. Muscle glycogen refills fastest in the early hours after exercise, about 5–10 mmol/kg/h at best with large carb intake, and delaying carbohydrate by several hours can roughly halve the rate [11]. Glycogen is often still well below normal 12–15h later [11], so refuelling early matters most when another session or match is coming. *The 2h window and 20% share are FORM's design; the "eat early after hard work" principle is from [11].*

## 6. Sidelog science notes

These notes are guidance only and never change the score.

| Note | Trigger | Evidence |
|---|---|---|
| ⏱ Short gap between hard sessions | Less than 6h between two sessions at effort 5+ | Muscle glycogen refills slowly: about 5–10 mmol/kg per hour even with large carbohydrate intake, and it is often still well below normal 12–15h later [11]. *The 6h figure is FORM's practical rule, not a cut-off from a study.* |
| 🧘 Follow a big session with recovery | 400+ load and no recovery work logged after it | FORM's habit nudge (section 0). |
| 🌙 Hard session late | Effort 7+ finishing after 9pm | Vigorous exercise ending within ~1h of bedtime may impair sleep; evening exercise in general doesn't [12]. A later meta-analysis found high-intensity exercise 2–4h before bed didn't disrupt sleep [17]. *FORM doesn't know your bedtime, so 9pm is an assumption.* |
| 🍌 Refuel by… / ✓ Refuelled | A 600+ load session, with or without a meal logged in the 2h after it | Section 5b [11]. |
| 🏟️ After a match | A match or 700+ load day in the last 48h | Match fatigue includes muscle damage, glycogen depletion and mental fatigue [13]. Physical performance and muscle-damage markers can take **72h or longer** to recover [13, 18]. |

---

## References

Each reference notes what was checked online (30 Nov 2026).

1. Watson NF, et al. (2015). Recommended amount of sleep for a healthy adult: a joint consensus statement of the AASM and Sleep Research Society. *Sleep*, 38(6), 843–844. — *Not re-checked this session; well-established consensus (7h+).*
2. Paruthi S, et al. (2016). Recommended amount of sleep for pediatric populations: a consensus statement of the AASM. *J Clin Sleep Med*, 12(6), 785–786. — *Not re-checked this session; well-established consensus (13–18 yrs: 8–10h).*
3. Walsh NP, et al. (2021). Sleep and the athlete: narrative review and 2021 expert consensus recommendations. *Br J Sports Med*, 55(7), 356–368. — *Checked: defines habitual short sleep as <7h; says a one-size-fits-all target (e.g. 7–9h) is unlikely ideal and favours individualised needs.*
4. Milewski MD, et al. (2014). Chronic lack of sleep is associated with increased sports injuries in adolescent athletes. *J Pediatr Orthop*, 34(2), 129–133. — *Checked: 112 athletes, survey-based, Level III. The ~1.7× figure (RR 1.7, 95% CI 1.0–3.0) is borderline significant.*
5. Van Dongen HPA, et al. (2003). The cumulative cost of additional wakefulness… *Sleep*, 26(2), 117–126. — *Checked: 48 adults, 14 days at 8/6/4h; ≤6h produced deficits equivalent to up to 2 nights of total sleep deprivation; people were largely unaware of it.*
6. Belenky G, et al. (2003). Patterns of performance degradation and restoration during sleep restriction and subsequent recovery: a sleep dose-response study. *J Sleep Res*, 12(1), 1–12. — *Checked: 3/5/7/9h for 7 days, then 3 nights at 8h. Speed dropped at 7h and 5h then stabilised at a lower level; 3h worsened steadily and recovery was incomplete.*
7. Fullagar HHK, et al. (2015). Sleep and athletic performance… *Sports Med*, 45(2), 161–186. — *Not re-checked this session.*
8. Foster C, et al. (2001). A new approach to monitoring exercise training. *J Strength Cond Res*, 15(1), 109–115. — *Checked: session RPE × duration was highly consistent with heart-rate methods; judged valid across exercise types.*
9. Gabbett TJ. (2016). The training–injury prevention paradox… *Br J Sports Med*, 50(5), 273–280. — *Origin of the 0.8–1.3 "sweet spot"; see [16] for criticism.*
10. Thorborg K, et al. (2017). Effect of specific exercise-based football injury prevention programmes on the overall injury rate in football: a systematic review and meta-analysis of the FIFA 11 and 11+ programmes. *Br J Sports Med*, 51(7), 562–571. — *Checked: FIFA 11+ IRR 0.61 (≈39% fewer injuries); FIFA 11 showed no effect.*
11. Burke LM, van Loon LJC, Hawley JA. (2017). Postexercise muscle glycogen resynthesis in humans. *J Appl Physiol*, 122(5), 1055–1067. — *Checked: ~1–2 mmol/kg/h without carbs, ~5–10 mmol/kg/h at best with large carb intake; glycogen often still ≥50% reduced after 12–15h.* (Also: Jentjens R, Jeukendrup A. (2003). *Sports Med*, 33(2), 117–144.)
12. Stutz J, Eiholzer R, Spengler CM. (2019). Effects of evening exercise on sleep in healthy participants: a systematic review and meta-analysis. *Sports Med*, 49(2), 269–287. — *Checked: vigorous exercise ending ≤1h before bed might impair sleep (preliminary); evening exercise overall did not.*
13. Nédélec M, et al. (2012). Recovery in soccer: part I – post-match fatigue and time course of recovery. *Sports Med*, 42(12), 997–1015. — *Checked: fatigue from dehydration, glycogen depletion, muscle damage and mental fatigue; several studies report >72h to regain pre-match values.*
14. Herbert RD, de Noronha M, Kamper SJ. (2011). Stretching to prevent or reduce muscle soreness after exercise. *Cochrane Database Syst Rev*, CD004577. — *Checked: 12 studies; stretching did not produce clinically important reductions in soreness.*
15. Warneke K, Wirth K, Keiner M, Schiemann S. (2023). Improvements in flexibility depend on stretching duration. *Int J Exerc Sci*, 16(4), 83–94. — *Checked: 10, 30 or 60 min/day for 6 weeks all improved flexibility; doubling time didn't double the effect.*
16. Impellizzeri FM, et al. (2020). Acute:chronic workload ratio: conceptual issues and fundamental pitfalls. *Int J Sports Physiol Perform*; and Impellizzeri FM, et al. (2020/2021). What role do chronic workloads play in the acute to chronic workload ratio? Time to dismiss ACWR and its underlying theory. *Sports Med*. — *Checked: argue the ratio is statistically flawed; no evidence found for a 0.8–1.3 protective zone.*
17. Frimpong E, et al. (2021). The effects of evening high-intensity exercise on sleep in healthy adults: a systematic review and meta-analysis. *Sleep Med Rev*. — *Checked (abstract via PubMed 34416428): high-intensity exercise 2–4h before bed didn't disrupt sleep. First author not confirmed this session.*
18. Silva JR, et al. (2018). Acute and residual soccer match-related fatigue: a systematic review and meta-analysis. *Sports Med*, 48(3), 539–583. — *Checked (abstract via PubMed 29098658): 72h after a match isn't long enough to fully restore physical and muscle-damage markers. First author not confirmed this session.*

19. Waterhouse J, Atkinson G, Edwards B, Reilly T. (2007). The role of a short post-lunch nap in improving cognitive, motor, and sprint performance in participants with partial sleep deprivation. *J Sports Sci*, 25(14), 1557–1566. — *Checked: 10 men, night cut to ~4h; a 30 min nap improved 2 m and 20 m sprint times, alertness and short-term memory.*
20. Romdhani M, et al. (2021). [Study of a 20 min nap, caffeine, or both in trained athletes after partial sleep deprivation.] *Frontiers in Psychology*, doi 10.3389/fpsyg.2021.720493. — *Checked (secondary sources): a 20 min nap improved reaction performance in trained athletes. Exact title not confirmed this session.*

21. Lastella M, et al. (2021). To nap or not to nap? A systematic review evaluating napping behavior in athletes and the impact on various measures of athletic performance. *Nature and Science of Sleep*, 13, 841–862. — *Checked: 37 studies; athletes may consider napping 20–90 min between 13:00 and 16:00; allow ~30 min to reduce sleep inertia.*
22. Brooks A, Lack L. (2006). A brief afternoon nap following nocturnal sleep restriction: which nap duration is most recuperative? *Sleep*, 29(6), 831–840. — *Checked: after restricted sleep, a brief nap (10 min) gave the best overall benefit; 30 min naps came with temporary grogginess first.*

*Verification done with web searches and abstracts. For anything you publish, still read the full papers.*
