/**
 * Real Mathematical Hydrology & Graph-Triage Engine for VARSHA
 * (National Disaster Response & Satellite Triage Grid // NDMA · NDRF)
 * 
 * Implements deterministic equations:
 * 1. Exponential Flood Stage Surge H(t) = H_base + Delta_H_max * (1 - e^(-k * t))
 * 2. Multi-Modal Corridors Closure Countdown & Rescue Difficulty Index D_rescue
 * 3. Silent Distress & Priority Triage Score P_score
 */

export interface SimulationMathState {
  t_sec: number; // 0 to 156.0
  current_act: 1 | 2 | 3 | 4;
  current_chapter: 1 | 2 | 3 | 4 | 5 | 6;
  act_progress: number; // 0.0 to 1.0 within chapter
  
  // 1. Exponential Flood Stage Surge
  h_base_m: number;
  delta_h_max_m: number;
  k_rate: number;
  h_current_m: number;
  h_danger_m: number;
  surge_percentage: number;

  // 2. Multi-Modal Corridors & Blockages
  corridors: {
    road: {
      name: string;
      critical_submersion_elev_m: number;
      t_close_sec: number;
      t_rem_sec: number;
      is_blocked: boolean;
      status_text: string;
    };
    rail: {
      name: string;
      critical_submersion_elev_m: number;
      t_close_sec: number;
      t_rem_sec: number;
      is_blocked: boolean;
      status_text: string;
    };
    valley_hlz: {
      name: string;
      t_close_sec: number;
      t_rem_sec: number;
      is_blocked: boolean;
      status_text: string;
    };
    air: {
      name: string;
      hlz_name: string;
      is_active: boolean;
      status_text: string;
    };
  };
  active_cascade_step: 0 | 1 | 2 | 3 | 4;
  blocked_modes_count: number;
  d_rescue_score: number; // 0 to 100

  // 3. Telecom Blackout Ratio & VIIRS Light Ratio
  telecom_blackout_ratio: number; // 0.0 to 1.0
  viirs_radiance_ratio: number; // 1.0 down to 0.05
}

export class SimulationMath {
  /**
   * Evaluates exponential flood surge height H(t)
   * Formula: H(t) = H_base + Delta_H_max * (1 - e^(-k * t))
   */
  public static calculateSurgeHeight(
    h_base: number,
    delta_h_max: number,
    k_rate: number,
    t_sec: number
  ): number {
    const surge = delta_h_max * (1 - Math.exp(-k_rate * t_sec));
    return Math.round((h_base + surge) * 100) / 100;
  }

  /**
   * Evaluates Rescue Difficulty Index (D_rescue)
   * Formula: D_rescue = min(100, 25 * N_blocked + 15 * (H(t) / H_danger) + 20 * B_telecom)
   */
  public static calculateRescueDifficulty(
    n_blocked: number,
    h_current: number,
    h_danger: number,
    b_telecom: number
  ): number {
    const term1 = 25 * n_blocked;
    const term2 = 15 * Math.min(2.5, h_current / Math.max(0.1, h_danger));
    const term3 = 20 * b_telecom;
    const raw = term1 + term2 + term3;
    return Math.min(100, Math.max(0, Math.round(raw)));
  }

  /**
   * Evaluates Priority Triage Score for a settlement P_score
   * Formula: P_score = clamp(0, 100, 0.35 * I_iso + 0.30 * B_viirs_telecom + 0.20 * (Pop / Pop_max) + 0.15 * (1 / (T_rem + 1)))
   */
  public static calculatePriorityScore(
    is_isolated: boolean,
    telecom_power_loss: number, // 0 to 1
    population: number,
    pop_max: number = 8000,
    t_rem_sec: number = 0
  ): number {
    const i_iso = is_isolated ? 100 : 0;
    const b_telecom = telecom_power_loss * 100;
    const pop_ratio = Math.min(1.0, population / Math.max(1, pop_max)) * 100;
    const urgency = (1 / (Math.max(0, t_rem_sec) + 1)) * 100;

    const score = 0.35 * i_iso + 0.30 * b_telecom + 0.20 * pop_ratio + 0.15 * urgency;
    return Math.min(100, Math.max(0, Math.round(score * 10) / 10));
  }

  /**
   * Computes state for exact moment within 6-chapter simulation
   */
  public static evaluateAtTime(
    t_sec: number,
    scenarioParams: {
      h_base_m: number;
      delta_h_max_m: number;
      h_danger_m: number;
      k_rate?: number;
      road_name: string;
      rail_name: string;
      air_name: string;
      hlz_name: string;
    },
    chapterIndexOverride?: number
  ): SimulationMathState {
    const t = Math.min(156.0, Math.max(0.0, t_sec));
    const k = scenarioParams.k_rate || 0.042;

    // Determine Chapter (0 to 5) across 156.0s master timeline
    let chapterIdx = 0;
    if (typeof chapterIndexOverride === 'number') {
      chapterIdx = Math.max(0, Math.min(5, chapterIndexOverride));
    } else {
      if (t < 26.0) chapterIdx = 0;
      else if (t < 52.0) chapterIdx = 1;
      else if (t < 88.0) chapterIdx = 2;
      else if (t < 106.0) chapterIdx = 3;
      else if (t < 132.0) chapterIdx = 4;
      else chapterIdx = 5;
    }

    const current_chapter = (chapterIdx + 1) as 1 | 2 | 3 | 4 | 5 | 6;
    
    // Map chapters to 4 traditional acts for HUD consistency:
    // Ch 1, 2 -> Act 1 (Baseline & Wipe)
    // Ch 3 -> Act 2 (Blackout & Silent Distress)
    // Ch 4, 5 -> Act 3 (Road cut & Alternate corridors)
    // Ch 6 -> Act 4 (Mission Lock)
    let current_act: 1 | 2 | 3 | 4 = 1;
    if (chapterIdx <= 1) current_act = 1;
    else if (chapterIdx === 2) current_act = 2;
    else if (chapterIdx <= 4) current_act = 3;
    else current_act = 4;

    // Exponential surge height
    const h_current_m = this.calculateSurgeHeight(
      scenarioParams.h_base_m,
      scenarioParams.delta_h_max_m,
      k,
      chapterIdx === 0 ? 0 : t
    );
    const surge_percentage = Math.min(
      100,
      Math.round(((h_current_m - scenarioParams.h_base_m) / Math.max(0.1, scenarioParams.delta_h_max_m)) * 100)
    );

    // Corridors state driven by chapter:
    // Chapter 1 (0): Road passable, rail active, air standby
    // Chapter 2 (1): Water rising, road passable
    // Chapter 3 (2): Blackout, road monitored
    // Chapter 4 (3): 5s countdown -> road severed
    // Chapter 5 (4): Road severed, rail & boat & air active reroute
    // Chapter 6 (5): Multi-modal mission lock
    const road_blocked = chapterIdx >= 4 || (chapterIdx === 3 && t >= 101.0);
    const road_countdown = chapterIdx === 3 ? Math.max(0, Math.ceil(101.0 - t)) : chapterIdx < 3 ? 5 : 0;
    const road_status = road_blocked
      ? 'BLOCKED — CANNOT BE RESCUED VIA THIS ROUTE'
      : chapterIdx === 3
        ? `CLOSING IN 0${road_countdown}s`
        : 'PASSABLE // OPEN';

    const rail_blocked = false;
    const rail_status = chapterIdx >= 4 ? 'ALTERNATE ORANGE SPUR // ACTIVE' : 'MONITORED // STANDBY';

    const valley_hlz_blocked = chapterIdx >= 3;
    const valley_hlz_status = valley_hlz_blocked ? 'HLZ INUNDATED' : 'FORWARD PAD OPEN';

    const air_active = chapterIdx >= 4;
    const air_status = chapterIdx === 5 
      ? 'SAFE ROUTE VERIFIED // DISPATCH ACTIVE' 
      : chapterIdx === 4 
        ? 'EVALUATING ALTERNATE AIR CORRIDOR' 
        : 'STANDBY RIDGE HLZ';

    let n_blocked = 0;
    if (road_blocked) n_blocked += 1;
    if (valley_hlz_blocked) n_blocked += 1;

    // Telecom & VIIRS Radiance
    const b_telecom = chapterIdx >= 2 ? 0.95 : 0.0;
    const viirs_ratio = chapterIdx >= 2 ? 0.12 : 1.0;

    const d_rescue_score = this.calculateRescueDifficulty(
      n_blocked,
      h_current_m,
      scenarioParams.h_danger_m,
      b_telecom
    );

    let active_cascade_step: 0 | 1 | 2 | 3 | 4 = 0;
    if (chapterIdx === 3) active_cascade_step = 1;
    else if (chapterIdx === 4) active_cascade_step = 3;
    else if (chapterIdx === 5) active_cascade_step = 4;

    return {
      t_sec: t,
      current_act,
      current_chapter,
      act_progress: 0.5,
      h_base_m: scenarioParams.h_base_m,
      delta_h_max_m: scenarioParams.delta_h_max_m,
      k_rate: k,
      h_current_m,
      h_danger_m: scenarioParams.h_danger_m,
      surge_percentage,
      corridors: {
        road: {
          name: scenarioParams.road_name,
          critical_submersion_elev_m: 180,
          t_close_sec: 50,
          t_rem_sec: road_countdown,
          is_blocked: road_blocked,
          status_text: road_status
        },
        rail: {
          name: scenarioParams.rail_name,
          critical_submersion_elev_m: 165,
          t_close_sec: 70,
          t_rem_sec: 5,
          is_blocked: rail_blocked,
          status_text: rail_status
        },
        valley_hlz: {
          name: 'Forward Valley HLZ',
          t_close_sec: 75,
          t_rem_sec: valley_hlz_blocked ? 0 : 5,
          is_blocked: valley_hlz_blocked,
          status_text: valley_hlz_status
        },
        air: {
          name: scenarioParams.air_name,
          hlz_name: scenarioParams.hlz_name,
          is_active: air_active,
          status_text: air_status
        }
      },
      active_cascade_step,
      blocked_modes_count: n_blocked,
      d_rescue_score,
      telecom_blackout_ratio: b_telecom,
      viirs_radiance_ratio: viirs_ratio
    };
  }
}
