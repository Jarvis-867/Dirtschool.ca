// Topic, then prompt | answer | distractors | explanation. Keep order stable for saved attempts.
const bank = [
[
"Which machine pushes a broad layer of soil with a front blade?|Dozer|Excavator|Articulated truck|The blade pushes material ahead of the tracks.",
"You need to dig below the tracks and swing the bucket to a stockpile. Which machine fits?|Excavator|Smooth drum roller|Motor grader|The boom and stick reach below track level and the upper structure swings.",
"Which machine uses a long adjustable mouldboard between its axles to trim a road?|Motor grader|Wheel loader|Scraper|The mouldboard can be angled to move material along the road.",
"What does a smooth drum roller primarily do?|Compact material|Haul spoil|Trim a ditch with a bucket|The drum applies compactive effort. Equipment selection depends on the material and specification."
],[
"A pad measures 12 m by 8 m. Strip 250 mm evenly. How much comes out in place?|24 m³|240 m³|96 m³|250 mm is 0.25 m. Multiply 12 × 8 × 0.25.",
"A drawing shows 0.75 ft. How many inches is that?|9 in|7.5 in|8 in|Multiply decimal feet by 12. Three quarters of 12 is nine.",
"A road rises 1.5 m in 50 horizontal metres. What’s the grade?|3%|1.5%|0.03%|Divide 1.5 by 50 and multiply by 100.",
"You have 200 bank m³ and 20% swell. What loose volume do you expect?|240 m³|160 m³|220 m³|Multiply the bank volume by 1.20. The same mass occupies more space."
],[
"Ground is 101.65 m. Design at that spot is 101.90 m. What’s the call?|Fill 25 cm|Cut 25 cm|Fill 2.5 cm|The ground is lower than the target by 0.25 m.",
"Same level beam, upright rod reading up from zero at the foot. Target reading 1.60 m, actual 1.72 m. Where’s the ground?|12 cm low|12 cm high|On grade|A larger reading means a longer distance down from the beam.",
"Starting at 100.00 m, a road falls 2% over 15 horizontal metres. Target at the end?|99.70 m|100.30 m|99.98 m|The fall is 15 × 0.02 = 0.30 m. Subtract it from the start.",
"The stake says C 20. You don’t know the units or reference. What comes first?|Confirm both with survey|Assume centimetres from ground|Assume tenths from the hub|You need the job’s marking convention and reference before doing the math."
],[
"The legend says EG is existing and FG is finished. At B, EG is 98.70 and FG is 98.50, both metres. What’s needed?|Cut 20 cm|Fill 20 cm|Cut 2 cm|Compare both elevations at B. Existing ground is 0.20 m high.",
"The centreline station is 2+450 using kilometre plus metre notation. Distance from zero?|2,450 m|650 m|245 m|Two kilometres plus 450 metres gives 2,450 metres.",
"A print has been resized. What should you use to find a labelled length?|The verified written dimension|A ruler with the original scale|The nearest contour interval|Resizing changes the paper scale. Confirm the current revision and use its dimensions.",
"The section shows 3H to 1V. For a 2 m vertical change, what is one side’s horizontal run?|6 m|3 m|12 m|Multiply the vertical difference by three. This is drawing geometry only."
],[
"US OSHA excavation example. Workers will be exposed after a rainstorm. Who must inspect before they resume?|A competent person|Any available driver|Nobody if yesterday’s check passed|Rain can change conditions. A competent person must reinspect after rainstorms. See 1926.651(k).",
"US OSHA excavation example. A competent person spots signs of a possible cave-in. What happens to exposed workers?|Remove them until precautions are in place|Keep digging until the next break|Move them a little closer to the wall|Exposed employees must be removed from danger until necessary precautions are taken. See 1926.651(k).",
"US OSHA excavation example. Is depth alone enough to establish the under-five-foot cave-in protection exception in soil?|No, a competent person must also find no sign of a potential cave-in|Yes, for all soil|Yes, if the shift is short|The shallow excavation exception also requires an examination by a competent person. See 1926.652(a).",
"US OSHA excavation example. With exposure expected, when does the competent person inspect the excavation and protective systems?|Before work and as needed during the shift|Only at the end of the week|Only when someone reports damage|Inspections include adjacent areas and must also follow rainstorms or other hazard-increasing events. See 1926.651(k)."
],[
"Four trucks each complete two trips per hour. How many trips in ten hours at that rate?|80|40|20|Four trucks × two trips × ten hours.",
"A loader can supply 150 loose m³/h. Trucks can remove 100 loose m³/h. Steady output with no stockpiling?|100 loose m³/h|150 loose m³/h|250 loose m³/h|The slower stage limits the combined output.",
"A box holds 15 m³. Loose density is 2 t/m³ and the example payload cap is 20 t. What volume meets both limits?|10 m³|15 m³|30 m³|20 ÷ 2 = 10 m³. Check all applicable limits separately on a real job.",
"You need to haul 301 loose m³. Each trip takes up to 15 loose m³. Minimum trips by volume?|21|20|19|Twenty trips move 300 m³. The last cubic metre needs another trip."
],[
"Practice display. Design is 100.00 m with a −15 cm offset. What’s the target?|99.85 m|100.15 m|99.15 m|Add the signed offset to design. The target is 15 cm below design.",
"Practice display. Edge is 100.08 m. Target is 100.00 m. Positive raises the edge. What change hits target?|−8 cm|+8 cm|−80 cm|Target minus edge is −0.08 m.",
"A practice screen reads zero against a surface 20 cm below finished grade. Where is the edge relative to finish?|20 cm below|At finish|20 cm above|Zero is relative to the selected target including its offset.",
"Practice display. Edge at 99.90 m, design at 100.00 m, offset +5 cm. How far must the edge rise?|15 cm|5 cm|10 cm|The target is 100.05 m. Subtract 99.90 m."
],[
"A job estimate says 250 trips by volume and 270 by payload. Which count should you investigate as the minimum?|270|250|260|Both constraints apply. The larger trip count governs this estimate.",
"A stockpile was measured loose. The estimate adds bank-to-loose swell again. What went wrong?|Swell was counted twice|The pile needs more swell|The mass doubled|Use the measured loose volume for hauling. Swell applies when converting from bank.",
"Every grade check differs by exactly 15 cm. The model shows an unexpected −15 cm offset. What do you verify first?|Selected surface, offset and independent reference|Truck cycle time|Bucket capacity|Check the reference and target before accepting a reading. The offset is a clue, not proof.",
"An estimate uses 200 as metres for a depth marked 200 mm. What should replace it in a metre-based calculation?|0.20|2.00|20.00|Divide millimetres by 1,000 before multiplying dimensions."
]].map((rows,t)=>rows.map((row,i)=>({t,id:t*4+i,parts:row.split('|')}))).flat()
