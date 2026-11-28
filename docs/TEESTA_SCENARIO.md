# Teesta Flash Flood & GLOF Scenario (October 2023)

## Historical Context & Simulation Framework

On the night of **3–4 October 2023**, a catastrophic Glacial Lake Outburst Flood (GLOF) originated from the high-altitude **South Lhonak Lake** (~5,200 meters above sea level) in northwestern Sikkim, India. The sudden breach of the lake's lateral moraine released tens of millions of cubic meters of water mixed with glacial till and boulders into the headwaters of the Chungthang valley.

### Downstream Propagation Sequence

1. **Chungthang Dam Impact (02:40 IST)**:
   The flash flood surge struck the 1200 MW Teesta-III Hydroelectric Project dam at Chungthang. The barrage was rapidly overtopped and structurally compromised, unleashing an amplified debris torrent down the Teesta gorge.

2. **Isolation of Mangan & Upper Valleys**:
   Access roads linking Chungthang to Lachen, Lachung, and Dzongu were washed out. Key bridges—including the Sankalang bridge and Toong/Naga crossing—were destroyed, isolating thousands of residents and military stations.

3. **Gorge Transmission to Dikchu, Singtam, and Rangpo (03:30 – 07:45 IST)**:
   The wave propagated downstream through narrow river gorges with high velocity. Riverbed residential sectors, commercial markets, and military bases at Singtam and Rangpo were deeply inundated by slurry and silt.

4. **NH-10 Highway Severance at Teesta Bazaar (08:30 IST)**:
   At Teesta Bazaar, where the river pinches through steep cliffs, backwater surge submerged the market up to the first floor and completely destroyed multiple kilometers of National Highway 10 (the lifeline linking Gangtok and Sikkim with West Bengal and the rest of India).

5. **Entry to the North Bengal Plains (Sevoke & Jalpaiguri)**:
   The flood debouched into the plains past Coronation Bridge at Sevoke. The Teesta Barrage at Gazaldoba discharged upwards of 200,000 cusecs, breaching right-bank embankments at Domohani and flooding agricultural tracts across Jalpaiguri district.

---

## Simulated Representation in VARSHA

**VARSHA Phase 1** captures this multi-tier mountain-to-plains disaster topology:

- **24 Settlements**: Covering extreme high-altitude alpine zones (Lachen, Lachung at >2,700m), mid-gorge river towns (Chungthang, Dikchu, Singtam, Rangpo at 300–1,800m), Kalimpong hill links (Melli, Teesta Bazaar, Rambi, Kalijhora at 150–250m), and downstream lowlands (Sevoke, Gazaldoba, Domohani, Jalpaiguri Sadar at 80–140m).
- **17 Road Segments**: Simulating real highway corridors and alternative ridge paths (NH-10, NH-310A, Dzongu arterial, and Kalimpong-Pedong ridge bypass).
- **Satellite Remote Sensing**:
  - **VIIRS Day/Night Band Radiance**: Pre-event (Oct 02) baseline vs post-event (Oct 04) radiance levels showing catastrophic power drops (-85% to -96%) in dam-proximate settlements.
  - **Sentinel-1 SAR**: Microwave radar flood extent delineating water pooling despite heavy mountain cloud obscuration.
- **Priority Triage Matrix**: Algorithmic weighting combining flood exposure, physical ground severance, power failure, and vulnerable populations to automatically triage IAF helicopter air-drops, SDRF boat rescues, and BRO heavy engineering.
