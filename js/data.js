const CATEGORIES = ["Road damage", "Water supply", "Streetlight", "Garbage", "Drainage", "Public safety"];
const STATUSES = ["open", "progress", "resolved"];
const STATUS_LABEL = { open: "Open", progress: "In progress", resolved: "Resolved" };
const CAT_BLURB = {
  "Road damage": "Potholes, broken footpaths",
  "Water supply": "Dry taps, leaking pipes",
  "Streetlight": "Dead or flickering lights",
  "Garbage": "Uncollected or dumped waste",
  "Drainage": "Open drains, sewage, flooding",
  "Public safety": "Dark spots, hazards"
};
// I(id, title, category, place, description, status, supporters, days since reported, comments)
const C = (by, text, officer) => ({ by, text, officer: !!officer });
const I = (id, title, cat, place, desc, status, votes, days, comments) => ({ id, title, cat, place, desc, status, votes, voted: false, days, comments, by: "Resident" });
const SEED_ISSUES = [
  I(1, "Large pothole near bus stand", "Road damage", "Main Road, opposite the bus stand", "Two-wheelers are skidding here, especially after rain. The hole is about a foot wide and fills with water, so riders cannot see how deep it is.", "progress", 24, 6, [C("Ward office", "Inspection done. Repair is scheduled for this week.", true)]),
  I(2, "Streetlight off for a week", "Streetlight", "Temple Street", "The whole lane is dark at night and women avoid walking here after 7 pm. Three poles in a row are affected.", "open", 15, 7, []),
  I(3, "Garbage not collected", "Garbage", "Market Lane", "Bins overflow every morning and attract stray dogs. Shopkeepers have started burning the waste, which is making the smell and smoke worse.", "resolved", 19, 12, [C("Ward office", "Collected on Monday. Pickup is now twice a day.", true), C("Resident", "Thanks, the lane is clean again.")]),
  I(4, "Open drain near school gate", "Drainage", "School Road", "The drain cover is broken right at the school gate. Young children walk beside it every morning and afternoon.", "open", 31, 9, [C("Resident", "Please fence it off until it is fixed.")]),
  I(5, "No water supply for three days", "Water supply", "Gandhi Nagar, Block C", "The tap line has been dry since Sunday. Tankers are not coming and families are buying water at high prices.", "progress", 27, 3, [C("Ward officer", "Valve repair is under way. Supply should return within 24 hours.", true)]),
  I(6, "Broken footpath slabs", "Road damage", "Station Road", "Slabs are loose and tilt when stepped on. Elderly walkers have tripped here more than once.", "open", 8, 14, []),
  I(7, "Overflowing sewage at junction", "Drainage", "Canal Junction", "Foul smell and standing water for two weeks. Auto drivers have started avoiding this junction.", "open", 22, 14, []),
  I(8, "Dark underpass", "Public safety", "Railway Underpass", "All four lights are dead. People coming off late trains have to walk through it in complete darkness.", "progress", 17, 10, [C("Ward officer", "Electrical team assigned. New fittings ordered.", true)]),
  I(9, "Leaking water pipe", "Water supply", "Park Avenue", "Clean drinking water runs onto the road all day from a cracked joint.", "resolved", 11, 20, [C("Ward office", "Pipe replaced and tested.", true)]),
  I(10, "Dumped construction waste", "Garbage", "Riverside Plot", "Rubble has been dumped overnight and blocks half the road. Cars cannot pass in both directions.", "open", 6, 2, [])
];
const TIPS = [
  ["Pin down the place", "Name the street, nearest landmark or pole number. 'Main Road, opposite the bus stand' beats 'near the market'."],
  ["Say who it affects", "Mention children, elderly people, riders or shops. Officers prioritise by risk."],
  ["Say how long and how bad", "'Dry for three days' or 'about a foot wide' helps a team decide what to bring."],
  ["Share it with neighbours", "Every supporter moves the report up the list the ward office sees first."]
];
const FAQ = [
  ["Who sees my report?", "Everyone in your ward can see it and support it. Ward officers can see it too, and they are the only people who can change its status."],
  ["How do I get a problem fixed faster?", "Give an exact place and a clear description, then ask neighbours to support the report. Reports with more support are listed first, so urgent problems rise to the top."],
  ["What do the statuses mean?", "Open means nobody has started. In progress means work is assigned to a team. Resolved means the problem is fixed. If it is not really fixed, comment on the report and say so."],
  ["Can I report the same problem twice?", "Please search first. If someone has already reported it, support that report instead. One report with many supporters is stronger than five single ones."],
  ["Do I need an account?", "You can browse and search without one. You need a free account to report, support or comment, so officers know who to follow up with."],
  ["Is this the official government portal?", "No. WardWatch is a demo project and does not send reports to any real authority. Nothing you enter leaves your browser."]
];
