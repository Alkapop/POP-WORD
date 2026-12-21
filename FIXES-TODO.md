# POP-WORD — Fixes To Do

**Status 2026-11-23: every item below is done.** `node build/verify-content.mjs --strict` is clean across all books
(3521 referenced quotations, 0 lemma, 0 quote issues) and `node build/build-data.mjs` passes.
The lists are kept as a record of what was fixed. Add new items here if a check finds any.

---

## 1. Re-fetch the one-chapter books (do this before Philemon, 2 John, 3 John, Jude)

**Done properly 2026-11-29.** bible-api.com was allowed for the cloud session, and `NODE_USE_ENV_PROXY=1 node build/fetch-nt.mjs` replaced the four stand-ins with the same WEB edition as the other books. bible-api also numbers 3 John with **14** verses, so the script now asks for 1:1-14 (it had asked for 15 and got a 404). Every existing quotation still matched (G2 all books exit 0).

**Earlier, 2026-11-23, with a stand-in.** bible-api.com is blocked from the cloud session, so the four files were filled
from the `world-english-bible` npm package 1.0.1 (a newer WEB revision; each file's `source` says so). That edition
has **14** verses in 3 John (it joins the old 14–15). Running `node build/fetch-nt.mjs` anywhere bible-api.com can be
reached replaces these stand-ins with the same edition as the other books — do that before or soon after writing them.

`sources/bible/{philemon,2john,3john,jude}-1.json` each contain **only verse 1**. The fetch
script is already fixed; it just has to be run on a machine with internet access
(the cloud session cannot reach bible-api.com).

```
node build/fetch-nt.mjs
node build/build-data.mjs
```

Check it worked — each should print the full verse count (25, 13, 15, 25):

```
node -e "for (const b of ['philemon','2john','3john','jude']) console.log(b, require('./sources/bible/'+b+'-1.json').verses.length)"
```

- [x] Philemon has 25 verses
- [x] 2 John has 13 verses
- [x] 3 John has 14 verses (both editions)
- [x] Jude has 25 verses

---

## 2. Quotations printed in non-WEB wording (42 items) — real errors

These quotation marks contain words that do not appear anywhere in the WEB text (usually
KJV/NIV wording or a paraphrase written as a quotation). Fix each by replacing the quoted words
with the exact WEB wording, or by removing the quotation marks if it is meant as a paraphrase.

On 2026-11-22 the verifier began checking quotations followed by “(v. N)”, which it had been skipping. That found 14 more; the 5 in 1 Corinthians, Philippians and Colossians were fixed at once, and the rest are listed here.

To see the list again at any time:

```
node build/verify-content.mjs
```

- [x] `2corinthians/chapter-2.json .scripture[v9]` — “forgive him, comfort him” → (v. 7) and
- [x] `2corinthians/chapter-2.json commentary.sections[0].paragraphs[0]` — “fightings outside, fear inside” → 7:5
- [x] `2corinthians/chapter-4.json commentary.sections[0].paragraphs[0]` — “his letters are weighty and strong, but his bodily presence is weak, and his speech is des…” → 10:10
- [x] `2corinthians/chapter-5.json visualMeditations[1].image` — “we must all be revealed before the bēma of Christ,” (reference before quote: Acts 18:12)
- [x] `2corinthians/chapter-5.json storyConnections[2].summary` — “receive him as you would receive me... But if he has wronged you at all, or owes you anyth” (reference before quote: 2 Corinthians 5:21)
- [x] `2corinthians/chapter-6.json commentary.sections[1].paragraphs[0]` — “His letters are weighty and strong, but his bodily presence is weak, and his speech is des…” → 10:10
- [x] `2corinthians/chapter-10.json storyConnections[1].summary` — “Don't look on his face, or on the height of his stature, because I have rejected him; for ” (reference before quote: 2 Corinthians 10:7)
- [x] `2corinthians/chapter-11.json lifeApplication.practices[0].body` — “This is where the power of Christ rests on me” → 12:9
- [x] `acts/chapter-17.json commentary.sections[1].paragraphs[0]` — “they act contrary to the decrees of Caesar, saying that there is another king, Jesus” → (v. 7) — and a
- [x] `ephesians/chapter-4.json lexicon[4].insight` — “he began to be sorrowful and severely troubled” → Matthew 26:37
- [x] `john/chapter-1.json commentary.ntConnection.paragraphs[0]` — “For by him all things were created... all things have been created through him and for him…” → Colossians 1:16-17
- [x] `john/chapter-1.json commentary.ntConnection.paragraphs[0]` — “upholds all things by the word of his power” → Hebrews 1:2-3
- [x] `john/chapter-14.json commentary.ntConnection.paragraphs[1]` — “there is no other name under heaven, given among men, by which we must be saved” → Acts 4:12
- [x] `john/chapter-14.json storyConnections[1].summary` — “teach all things and remind” → (v. 26) turned
- [x] `john/chapter-18.json commentary.sections[0].paragraphs[1]` — “No one takes it from me, but I lay it down of myself,” → 10:18
- [x] `john/chapter-19.json commentary.sections[1].paragraphs[1]` — “No one takes it from me, but I lay it down of myself” → John 10:18
- [x] `john/chapter-19.json commentary.ntConnection.paragraphs[1]` — “wiped out the handwriting in ordinances which was against us... having nailed it to the cr…” → Colossians 2:14
- [x] `luke/chapter-9.json commentary.ntConnection.paragraphs[0]` — “we did not follow cunningly devised fables, when we made known to you the power and coming” (reference before quote: 2 Peter 1:16)
- [x] `malachi/chapter-1.json lexicon[1].insight` — “great beyond the border of Israel” → (v. 5); His na
- [x] `mark/chapter-5.json commentary.ntConnection.paragraphs[1]` — “Christ has been raised from the dead, the first fruits of those who are asleep” → 1 Corinthians 15:20
- [x] `mark/chapter-7.json commentary.ntConnection.paragraphs[0]` — “What God has cleansed, you must not call common” → Acts 10:15
- [x] `mark/chapter-7.json commentary.ntConnection.paragraphs[1]` — “God has shown me that I should not call any man common or unclean” → Acts 10:28
- [x] `matthew/chapter-10.json lexicon[3].insight` — “are not able to kill the psyche” → (v. 28), so th
- [x] `matthew/chapter-10.json holySpiritRevelation.items[2].body` — “Everyone who confesses me before men, him I will also confess… but whoever denies me befor” → (v. 32-33). Th
- [x] `matthew/chapter-16.json commentary.ntConnection.paragraphs[1]` — “take up your cross” → (v. 24) is ans
- [x] `matthew/chapter-24.json commentary.ntConnection.paragraphs[0]` — “the Lord himself will descend from heaven with... the trumpet of God... and... we... will ” (reference before quote: 1 Thessalonians 4:16)
- [x] `matthew/chapter-24.json commentary.ntConnection.paragraphs[1]` — “scoffers will come... saying, ‘Where is the promise of his coming?’... But the day of the …” → 2 Peter 3:3-10
- [x] `matthew/chapter-24.json storyConnections[0].summary` — “dash you to the ground... and not leave in you one stone on another” → Luke 19:44
- [x] `romans/chapter-2.json storyConnections[0].summary` — “You are the man.” → Romans 2:1
- [x] `romans/chapter-2.json storyConnections[0].summary` — “by this deed you have given great occasion to Yahweh's enemies to blaspheme” → 12:14
- [x] `romans/chapter-2.json storyConnections[2].summary` — “I knew that you are a gracious God, and merciful, slow to anger, and abundant in loving ki…” → Romans 2:4
- [x] `romans/chapter-4.json lifeApplication.practices[0].body` — “What was credited,” → Romans 4:8
- [x] `romans/chapter-4.json lifeApplication.practices[0].body` — “Blessed is David, whom the Lord will by no means charge with sin.” (reference before quote: Romans 4:8)
- [x] `romans/chapter-6.json commentary.ntConnection.paragraphs[0]` — “I have been crucified with Christ, and it is no longer I who live, but Christ lives in me.” (reference before quote: Galatians 2:20)
- [x] `romans/chapter-6.json commentary.ntConnection.paragraphs[0]` — “put to death your members which are on the earth” → 3:5
- [x] `romans/chapter-6.json commentary.ntConnection.paragraphs[1]` — “his own self bore our sins in his body on the tree, that we, having died to sins, might li…” → 1 Peter 2:24
- [x] `romans/chapter-8.json lifeApplication.practices[0].body` — “I am a debtor, but not to you” → (v. 12), and t
- [x] `romans/chapter-8.json storyConnections[2].summary` — “As for you, you meant evil against me, but God meant it for good, to save many people aliv…” → Romans 8:28
- [x] `romans/chapter-15.json lexicon[0].insight` — “bear one another’s burdens, and so fulfil the law of Christ” → Galatians 6:2
- [x] `romans/chapter-15.json lexicon[1].insight` — “receive him as you would receive me” → Romans 15:7
- [x] `romans/chapter-15.json lifeApplication.audit[1].body` — “even as Christ also received you” → (v. 7). Which 
- [x] `romans/chapter-16.json lexicon[0].insight` — “diakonos of the assembly that is at Cenchreae” (reference before quote: Romans 15:8)

---

## 3. Greek/Hebrew words not in their dictionary form (32 items) — real errors

The format rule says the printed word must match the Strong's lemma. These print an inflected
form (e.g. `παρέδωκαν` instead of `παραδίδωμι`) or a phrase. Fix by printing the lemma shown,
or by citing each word of a phrase with its own Strong's number.

- [x] `ephesians/chapter-3.json lexicon` — G5228 is “ὑπέρ” but printed “ὑπερεκπερισσοῦ”
- [x] `john/chapter-2.json v4` — G1135 is “γυνή” but printed “γύναι”
- [x] `john/chapter-10.json lexicon` — G5087 is “τίθημι” but printed “τίθημι / ψυχή”
- [x] `john/chapter-18.json v5` — G1510 is “εἰμί” but printed “ἐγώ εἰμί”
- [x] `john/chapter-18.json v6` — G1510 is “εἰμί” but printed “ἐγώ εἰμί”
- [x] `john/chapter-18.json v17` — G1510 is “εἰμί” but printed “οὐκ εἰμί”
- [x] `john/chapter-18.json lexicon` — G1510 is “εἰμί” but printed “ἐγώ εἰμί”
- [x] `john/chapter-20.json v1` — G991 is “βλέπω” but printed “βλέπει”
- [x] `john/chapter-20.json v8` — G4100 is “πιστεύω” but printed “ἐπίστευσεν”
- [x] `john/chapter-20.json v9` — G1492 is “εἴδω” but printed “ᾔδεισαν”
- [x] `john/chapter-20.json v11` — G2799 is “κλαίω” but printed “κλαίουσα”
- [x] `john/chapter-20.json v14` — G1492 is “εἴδω” but printed “ᾔδει”
- [x] `john/chapter-20.json v22` — G1720 is “ἐμφυσάω” but printed “ἐνεφύσησεν”
- [x] `john/chapter-20.json v25` — G4100 is “πιστεύω” but printed “πιστεύσω”
- [x] `john/chapter-20.json v29` — G3107 is “μακάριος” but printed “μακάριοι”
- [x] `john/chapter-20.json v29` — G4100 is “πιστεύω” but printed “πιστεύσαντες”
- [x] `john/chapter-20.json v30` — G4592 is “σημεῖον” but printed “σημεῖα”
- [x] `john/chapter-20.json v31` — G4100 is “πιστεύω” but printed “πιστεύητε”
- [x] `luke/chapter-11.json v3` — G1967 is “ἐπιούσιος” but printed “ἐπιούσιον”
- [x] `luke/chapter-11.json v8` — G335 is “ἀναίδεια” but printed “ἀναίδειαν”
- [x] `luke/chapter-11.json v20` — G1147 is “δάκτυλος” but printed “δακτύλῳ”
- [x] `luke/chapter-11.json v52` — G2807 is “κλείς” but printed “κλεῖδα”
- [x] `matthew/chapter-27.json v2` — G3860 is “παραδίδωμι” but printed “παρέδωκαν”
- [x] `matthew/chapter-27.json v3` — G3338 is “μεταμέλλομαι” but printed “μεταμεληθεὶς”
- [x] `matthew/chapter-27.json v4` — G121 is “ἄθωος” but printed “ἀθῷον”
- [x] `matthew/chapter-27.json v22` — G4717 is “σταυρόω” but printed “σταυρωθήτω”
- [x] `matthew/chapter-27.json v26` — G3860 is “παραδίδωμι” but printed “παρέδωκεν”
- [x] `matthew/chapter-27.json v29` — G1702 is “ἐμπαίζω” but printed “ἐνέπαιξαν”
- [x] `matthew/chapter-27.json v46` — G1459 is “ἐγκαταλείπω” but printed “ἐγκατέλιπες”
- [x] `romans/chapter-5.json lexicon` — G4183 is “πολύς” but printed “πολλῷ μᾶλλον”
- [x] `zechariah/chapter-13.json v1` — H2403 is “חַטָּאָה” but printed “חַטָּאת”
- [x] `zechariah/chapter-13.json lexicon` — H2403 is “חַטָּאָה” but printed “חַטָּאת”

---

## 4. Possibly wrong reference (28 items) — all reworded so each quote sits next to its own reference

The quoted words are genuine WEB text, but the nearest reference after them points somewhere
else. Usually that reference belongs to a *different* quotation in the same sentence, so most of
these need no change. Glance at each; fix only where the reference really is wrong.

- [x] `2corinthians/chapter-1.json visualMeditations[3].meaning` — “Now he who made us for this very thing is God, who also gave to us the down payment of the…” → Ephesians 1:14
- [x] `2corinthians/chapter-1.json commentary.ntConnection.paragraphs[1]` — “Now he who made us for this very thing is God, who also gave to us the down payment of the…” → Ephesians 1:13-14
- [x] `2corinthians/chapter-7.json commentary.ntConnection.paragraphs[2]` — “repentance to life” → Romans 2:4
- [x] `2corinthians/chapter-8.json storyConnections[1].summary` — “she, out of her poverty, gave all that she had to live on.” → 2 Corinthians 8:3
- [x] `2corinthians/chapter-12.json commentary.ntConnection.paragraphs[0]` — “left them again, went away, and prayed a third time, saying the same words” → Matthew 26:39
- [x] `ephesians/chapter-1.json commentary.ntConnection.paragraphs[2]` — “Now he who establishes us with you in Christ, and anointed us, is God; who also sealed us,…” → 2 Corinthians 5:5
- [x] `ephesians/chapter-4.json commentary.sections[3].paragraphs[0]` — “in the likeness of God” → Colossians 3:10
- [x] `galatians/chapter-2.json commentary.ntConnection.paragraphs[1]` — “no flesh will be justified by the works of the law” → Romans 3:20
- [x] `galatians/chapter-2.json commentary.ntConnection.paragraphs[1]` — “by the works of the law, no flesh will be justified in his sight. For through the law come…” → Romans 3:28
- [x] `galatians/chapter-3.json .scripture[v11]` — “For in it is revealed God’s righteousness from faith to faith. As it is written, ‘But the …” → Hebrews 10:38
- [x] `galatians/chapter-3.json commentary.sections[1].paragraphs[1]` — “For in it is revealed God’s righteousness from faith to faith. As it is written, ‘But the …” → Hebrews 10:38
- [x] `galatians/chapter-3.json commentary.ntConnection.paragraphs[2]` — “The righteous will live by faith.” → Romans 1:17
- [x] `galatians/chapter-3.json commentary.ntConnection.paragraphs[2]` — “For in it is revealed God’s righteousness from faith to faith. As it is written, ‘But the …” → Hebrews 10:38
- [x] `galatians/chapter-4.json commentary.ntConnection.paragraphs[1]` — “Abba, Father, all things are possible to you” → Romans 8:15
- [x] `galatians/chapter-4.json commentary.ntConnection.paragraphs[2]` — “to the city of the living God, the heavenly Jerusalem,” → Revelation 21:2
- [x] `galatians/chapter-5.json commentary.ntConnection.paragraphs[2]` — “he who loves his neighbor has fulfilled the law... Love therefore is the fulfillment of th…” → James 2:8
- [x] `galatians/chapter-5.json lexicon[1].insight` — “neither our fathers nor we were able to bear” → Matthew 11:29-30
- [x] `galatians/chapter-6.json commentary.ntConnection.paragraphs[1]` — “Behold, I am making all things new.” → Galatians 6:15
- [x] `galatians/final-review.json map.sections[1].body` — “Now that no man is justified by the law before God is evident, for, ‘The righteous will li…” → Romans 1:17
- [x] `john/chapter-19.json commentary.ntConnection.paragraphs[0]` — “This is he who came by water and blood, Jesus Christ; not with the water only, but with th…” → John 19:3
- [x] `luke/chapter-5.json commentary.ntConnection.paragraphs[0]` — “The saying is faithful and worthy of all acceptance, that Christ Jesus came into the world…” → Luke 5:32
- [x] `malachi/chapter-2.json commentary.ntConnection.paragraphs[0]` — “the two shall become one flesh; so that they are no more two, but one flesh. What therefor…” → Malachi 2:15
- [x] `mark/chapter-3.json commentary.ntConnection.paragraphs[0]` — “the Son of God was revealed, that he might destroy the works of the devil.” → Hebrews 2:14
- [x] `matthew/chapter-10.json commentary.sections[0].paragraphs[1]` — “to the Jew first, and also to the Greek” → Romans 1:16
- [x] `matthew/chapter-20.json commentary.ntConnection.paragraphs[0]` — “in the place of” → Matthew 20:28
- [x] `romans/chapter-8.json commentary.ntConnection.paragraphs[2]` — “in this we groan, longing to be clothed with our habitation which is from heaven” → Revelation 21:4
- [x] `romans/chapter-8.json storyConnections[1].summary` — “Abba, Father, all things are possible to you. Please remove this cup from me. However, not…” → Hebrews 5:7
- [x] `romans/chapter-15.json storyConnections[2].summary` — “Away with him!” → Romans 15:31

## 5. Word-family names in older notes (done)

The family-claim audit (every tagged family member's note says "<family> family") was introduced
with James. James through Revelation and the four one-chapter books are 0 / 0. Books written before
that predate many families, so their notes often do not name the family of a tagged word (the app
still shows the family when the word is tapped). Counts of unnamed tags on 2026-11-29:
1 Corinthians 302, Hebrews 295, 2 Corinthians 179, John 173, Ephesians 142, Romans 138,
Colossians 135, Matthew 133, 1 Timothy 131, 2 Timothy 101, Luke 101, 1 Thessalonians 97,
Philippians 95, Galatians 83, Mark 71, Acts 69, 2 Thessalonians 62, Titus 43, Zechariah 14,
Zephaniah 3, Malachi 2, Haggai 1. A few claim a family with no tagged member (2 Corinthians 1,
2 Thessalonians 1, Hebrews 2, John 1, Luke 1).
- [x] Name the families in these notes, book by book, and fix the unbacked claims. Done 2026-11-29: 2,251 family
  sentences added (each names the family and gives the word's own sense, and where two or more members meet in one
  verse it sets them side by side); Hebrew families are written ‘the Hebrew love family’ etc. The six unbacked claims
  were ordinary prose (‘the holy family goes home’, ‘a new family is born’) or a root inside a compound word, and were
  reworded. The family-claim audit is now 0 / 0 in every book.

---

## Strong's ids to correct in 2 Kings and 1 Chronicles (found 2026-12-21)

Each tag was compared with the Strong's numbers on the Hebrew words of its own verse, in the Open Scriptures
Hebrew Bible (npm `morphhb` 2.0.2). In these the tagged id is not on any word there. Some are only
numbering differences (a compound such as ‘princes of’, a name spelt two ways); others are wrong words, for example
2 Kings 5:3 ‘heal’, tagged H7495 רָפָא where the Hebrew has H622 אָסַף. Check each against the verse, then correct
the tag and any sentence that explains it.

### 2 Kings (236)

- [ ] 2:1 H3947 ‘take’ · 2:5 H6030 ‘answered’ · 2:13 H5375 ‘took up’ · 2:20 H935 ‘brought’ · 2:24 H5288 ‘youths’
- [ ] 3:8 H6030 ‘answered’ · 3:16 H4390 ‘full’ · 3:19 H977 ‘choice’ · 3:24 H1980 ‘went forward’
- [ ] 4:2 H5650 ‘servant’ · 4:5 H3627 ‘containers’ · 4:5 H8081 ‘oil’ · 4:8 H1980 ‘went’ · 4:9 H7200 ‘See’ · 4:10 H3427 ‘stay’ · 4:11 H1980 ‘went’ · 4:14 H6030 ‘answered’ · 4:20 H3947 ‘taken’ · 4:26 H7592 ‘ask’ · 4:27 H4751 ‘troubled’ · 4:30 H3206 ‘child’ · 4:31 H3206 ‘child’ · 4:32 H3206 ‘child’ · 4:34 H3027 ‘hands’ · 4:35 H3206 ‘child’
- [ ] 5:2 H8334 ‘waited on’ · 5:3 H7495 ‘heal’ · 5:3 H4994 ‘wish’ · 5:6 H7495 ‘heal’ · 5:7 H1245 ‘seeks’ · 5:7 H7495 ‘heal’ · 5:11 H7495 ‘heal’ · 5:15 H7200 ‘See’ · 5:20 H5650 ‘servant’ · 5:21 H3381 ‘came down’ · 5:23 H6696 ‘bound’ · 5:23 H5650 ‘servants’ · 5:23 H7760 ‘laid’ · 5:23 H6484 ‘urged’ · 5:25 H6440 ‘before’
- [ ] 6:1 H7200 ‘See’ · 6:2 H6030 ‘answered’ · 6:3 H6030 ‘answered’ · 6:5 H6086 ‘tree’ · 6:14 H5437 ‘surrounded’ · 6:16 H5973 ‘with’ · 6:16 H6030 ‘answered’ · 6:18 H5971 ‘people’ · 6:20 H376 ‘men’ · 6:22 H6030 ‘answered’ · 6:25 H4376 ‘sold’ · 6:28 H6030 ‘answered’ · 6:32 H4428 ‘king’ · 6:32 H2009 ‘Behold’
- [ ] 7:15 H8071 ‘garments’
- [ ] 8:5 H776 ‘land’ · 8:12 H6030 ‘answered’ · 8:13 H6030 ‘answered’ · 8:14 H5046 ‘told’ · 8:15 H3117 ‘day’
- [ ] 9:1 H247 ‘belt’ · 9:2 H3947 ‘take’ · 9:15 H6405 ‘escape’ · 9:16 H4818 ‘chariot’ · 9:17 H6571 ‘horseman’ · 9:17 H3141 ‘Joram’ · 9:19 H6030 ‘answered’ · 9:21 H4818 ‘chariot’ · 9:21 H3141 ‘Joram’ · 9:22 H3141 ‘Joram’ · 9:22 H6030 ‘answered’ · 9:23 H3141 ‘Joram’ · 9:24 H3581 ‘strength’ · 9:24 H3141 ‘Joram’ · 9:24 H2671 ‘arrow’ · 9:24 H4818 ‘chariot’ · 9:25 H8269 ‘captain’ · 9:25 H3058 ‘Jehu’ · 9:28 H4818 ‘chariot’ · 9:29 H6249 ‘eleventh’ · 9:37 H1366 ‘land’
- [ ] 10:7 H1736 ‘baskets’ · 10:7 H5971 ‘people’ · 10:9 H1980 ‘went’ · 10:11 H4828 ‘familiar friends’ · 10:11 H376 ‘men’ · 10:12 H1004 ‘house’ · 10:14 H1004 ‘house’ · 10:16 H4818 ‘chariot’ · 10:23 H1980 ‘went’ · 10:24 H1980 ‘went’ · 10:25 H2026 ‘kill’ · 10:29 H2403 ‘sins’ · 10:30 H3190 ‘done well’ · 10:33 H4519 ‘Manassites’ · 10:35 H3099 ‘Jehoahaz’
- [ ] 11:16 H1980 ‘went’ · 11:18 H1980 ‘went’
- [ ] 12:4 H5971 ‘people’ · 12:10 H935 ‘came’ · 12:16 H2403 ‘sin offerings’ · 12:17 H1980 ‘went’ · 12:18 H1980 ‘went’ · 12:20 H1870 ‘way’
- [ ] 13:1 H3099 ‘Jehoahaz’ · 13:5 H1980 ‘went’ · 13:10 H3099 ‘Jehoahaz’ · 13:14 H935 ‘came’ · 13:22 H3099 ‘Jehoahaz’
- [ ] 14:1 H3060 ‘Joash’ · 14:3 H3060 ‘Joash’ · 14:5 H2026 ‘killed’ · 14:7 H3920 ‘took’ · 14:8 H3099 ‘Jehoahaz’ · 14:11 H1980 ‘went’ · 14:23 H3060 ‘Joash’ · 14:26 H3605 ‘all’ · 14:27 H3060 ‘Joash’
- [ ] 15:10 H6440 ‘before’ · 15:12 H935 ‘came’ · 15:13 H2320 ‘month’ · 15:14 H1980 ‘went’ · 15:16 H1817 ‘gates’ · 15:16 H802 ‘women’ · 15:16 H8179 ‘gates’ · 15:36 H3605 ‘all’
- [ ] 16:5 H6887 ‘besieged’ · 16:7 H3027 ‘hand’ · 16:9 H2026 ‘killed’ · 16:9 H5971 ‘people’ · 16:9 H3947 ‘took’ · 16:17 H3772 ‘cut off’ · 16:18 H5493 ‘removed’
- [ ] 17:3 H935 ‘came’ · 17:4 H6213 ‘done’ · 17:5 H935 ‘came’ · 17:5 H1980 ‘went’ · 17:6 H3947 ‘took’ · 17:8 H2706 ‘statutes’ · 17:9 H6213 ‘did’ · 17:9 H3477 ‘right’ · 17:11 H639 ‘anger’ · 17:13 H2706 ‘statutes’ · 17:17 H639 ‘anger’ · 17:19 H2706 ‘statutes’ · 17:23 H559 ‘said’ · 17:23 H776 ‘land’ · 17:26 H8451 ‘law’ · 17:26 H1696 ‘spoke’ · 17:27 H8451 ‘law’ · 17:29 H3605 ‘every’ · 17:31 H5755 ‘Avvites’ · 17:32 H2076 ‘sacrificed’ · 17:33 H1870 ‘ways’ · 17:34 H2706 ‘statutes’ · 17:34 H6440 ‘before’ · 17:40 H6440 ‘before’
- [ ] 18:7 H1980 ‘went’ · 18:9 H935 ‘came’ · 18:10 H3947 ‘took’ · 18:13 H935 ‘came’ · 18:13 H3947 ‘took’ · 18:16 H2091 ‘gold’ · 18:16 H4676 ‘pillars’ · 18:17 H1419 ‘great’ · 18:17 H1980 ‘went’ · 18:18 H935 ‘came’ · 18:20 H6213 ‘do’ · 18:21 H3027 ‘hand’ · 18:24 H8269 ‘captain’ · 18:25 H935 ‘come’ · 18:26 H3045 ‘understand’ · 18:28 H6817 ‘cried’ · 18:31 H7965 ‘peace’ · 18:31 H935 ‘come’ · 18:31 H6086 ‘tree’
- [ ] 19:1 H1980 ‘went’ · 19:3 H5337 ‘deliver’ · 19:6 H5650 ‘servants’ · 19:8 H3920 ‘warring’ · 19:9 H935 ‘come’ · 19:13 H346 ‘Where’ · 19:14 H1980 ‘went’ · 19:18 H7843 ‘destroyed’ · 19:23 H7704 ‘field’ · 19:24 H2658 ‘dug’ · 19:24 H3001 ‘dry up’ · 19:24 H7272 ‘feet’ · 19:24 H4714 ‘Egypt’ · 19:25 H4801 ‘long ago’ · 19:25 H4013 ‘fortified’ · 19:26 H7710 ‘blasted’ · 19:28 H8663 ‘arrogance’ · 19:29 H5527 ‘springs’ · 19:32 H6440 ‘before’ · 19:35 H1980 ‘went’ · 19:35 H6965 ‘arose’
- [ ] 20:4 H8432 ‘middle’ · 20:5 H2009 ‘Behold’ · 20:6 H3027 ‘hand’ · 20:10 H1980 ‘go forward’ · 20:10 H268 ‘backward’ · 20:11 H268 ‘backward’ · 20:13 H4475 ‘dominion’
- [ ] 21:6 H639 ‘anger’ · 21:12 H2009 ‘Behold’ · 21:13 H376 ‘man’ · 21:15 H639 ‘anger’
- [ ] 22:16 H2009 ‘Behold’
- [ ] 23:3 H2706 ‘statutes’ · 23:5 H5439 ‘around’ · 23:11 H3996 ‘entrance’ · 23:18 H5117 ‘Let him be’ · 23:19 H3068 ‘Yahweh’ · 23:26 H1197 ‘burned’ · 23:29 H6547 ‘Pharaoh’ · 23:29 H5224 ‘Necoh’ · 23:30 H3099 ‘Jehoahaz’ · 23:33 H6547 ‘Pharaoh’ · 23:33 H5224 ‘Necoh’ · 23:34 H3099 ‘Jehoahaz’ · 23:36 H6249 ‘eleven’
- [ ] 24:12 H8066 ‘eighth’ · 24:16 H1540 ‘brought captive’ · 24:18 H6249 ‘eleven’
- [ ] 25:1 H3117 ‘day’ · 25:3 H7243 ‘fourth’ · 25:4 H1272 ‘fled’ · 25:4 H8147 ‘two’ · 25:8 H7637 ‘seventh’ · 25:11 H1473 ‘captive’ · 25:12 H3009 ‘fields’ · 25:19 H6485 ‘set over’ · 25:21 H1473 ‘captive’ · 25:29 H8138 ‘changed’ · 25:29 H3078 ‘Jehoiachin’

### 1 Chronicles (93)

- [ ] 1:38 H5827 ‘Ezer’ · 1:42 H5827 ‘Ezer’
- [ ] 2:46 H2039 ‘Haran’
- [ ] 4:3 H1121 ‘sons’ · 4:17 H3205 ‘bore’ · 4:43 H6003 ‘Amalekites’
- [ ] 6:1 H1649 ‘Gershon’ · 6:9 H3076 ‘Johanan’ · 6:10 H3076 ‘Johanan’ · 6:28 H3100 ‘Joel’ · 6:65 H8099 ‘Simeon’ · 6:77 H3881 ‘Levites’
- [ ] 7:6 H1121 ‘sons’ · 7:8 H3101 ‘Joash’ · 7:13 H3183 ‘Jahziel’ · 7:35 H3232 ‘Imna’
- [ ] 8:8 H1121 ‘children’
- [ ] 9:31 H4227 ‘pans’
- [ ] 10:2 H3083 ‘Jonathan’
- [ ] 11:5 H657 ‘Nevertheless’ · 11:34 H3083 ‘Jonathan’
- [ ] 12:4 H3110 ‘Johanan’ · 12:12 H3110 ‘Johanan’ · 12:14 H8269 ‘captains’ · 12:15 H5158 ‘valleys’ · 12:15 H6924 ‘east’ · 12:15 H3220 ‘west’ · 12:18 H8269 ‘captains’ · 12:20 H8269 ‘captains’ · 12:22 H582 ‘men’ · 12:24 H4421 ‘war’ · 12:25 H4421 ‘war’ · 12:27 H1004 ‘household’ · 12:31 H7626 ‘half-tribe’ · 12:32 H582 ‘men’ · 12:38 H5737 ‘order’
- [ ] 13:5 H5158 ‘brook’ · 13:7 H3318 ‘brought it out’
- [ ] 14:4 H1121 ‘children’ · 14:12 H6680 ‘gave a command’ · 14:13 H6213 ‘made’
- [ ] 15:5 H7218 ‘chief’ · 15:6 H7218 ‘chief’ · 15:7 H1647 ‘Gershom’ · 15:7 H7218 ‘chief’ · 15:8 H7218 ‘chief’ · 15:9 H7218 ‘chief’ · 15:10 H7218 ‘chief’ · 15:12 H1004 ‘households’ · 15:12 H935 ‘bring’ · 15:12 H4725 ‘place’ · 15:16 H7218 ‘chief’ · 15:18 H8145 ‘second’ · 15:19 H5414 ‘given’ · 15:22 H7218 ‘chief’
- [ ] 16:16 H1285 ‘covenant’ · 16:21 H5117 ‘allowed’
- [ ] 18:12 H130 ‘Edomites’ · 18:13 H130 ‘Edomites’
- [ ] 19:10 H970 ‘choice men’
- [ ] 20:4 H1121 ‘sons’
- [ ] 21:6 H3881 ‘Levi’ · 21:7 H3415 ‘displeased’ · 21:13 H6887 ‘distress’
- [ ] 23:4 H1732 ‘David’ · 23:6 H1648 ‘Gershon’ · 23:22 H802 ‘wives’ · 23:27 H3878 ‘Levi’
- [ ] 25:3 H8096 ‘Shimei’
- [ ] 26:21 H1004 ‘households’ · 26:28 H8013 ‘Shelomoth’ · 26:31 H1755 ‘generations’ · 26:31 H1004 ‘households’ · 26:32 H1004 ‘households’
- [ ] 27:7 H8269 ‘captain’ · 27:9 H8269 ‘captain’ · 27:10 H8269 ‘captain’ · 27:11 H8269 ‘captain’ · 27:12 H8269 ‘captain’ · 27:13 H8269 ‘captain’ · 27:14 H8269 ‘captain’ · 27:15 H8269 ‘captain’ · 27:17 H3878 ‘Levi’ · 27:21 H7626 ‘half-tribe’ · 27:21 H5714 ‘Iddo’ · 27:28 H3101 ‘Joash’ · 27:30 H6629 ‘flocks’ · 27:30 H3151 ‘Jaziz’ · 27:30 H1905 ‘Hagrite’
- [ ] 28:19 H1732 ‘David’
- [ ] 29:6 H1004 ‘households’ · 29:11 H5375 ‘exalted’ · 29:19 H2706 ‘statutes’

---

## Before publishing any book — the four checks

```
node build/build-data.mjs                          # G1: sections, exact WEB verses, Strong's ids
node build/verify-content.mjs <bookId> --strict    # G2: lemmas + quotations
node build/render-check.cjs app <bookId>           # G3: optional, needs Playwright + Chromium
```

G4: copy `app/css`, `app/data`, `app/js`, `app/index.html` into POP-WORD-PAGES and confirm
they are identical before pushing.

## Exact quotes from books we do not hold
These “…” quotes cite a book that is not in `sources/bible/`, so no gate can check them against the WEB.
Either fetch that chapter and verify the quote, or turn it into a ‘paraphrase’.

- `1corinthians/chapter-15.json` `.scripture[53].understanding`: Isaiah, “Death is καταπίνω — swallowed up, gulped down — εἰς νῖκος, i…”
- `acts/master-introduction.json` `.coreTheme.paragraphs[1]`: Isaiah, “‘You are my witnesses,' says Yahweh, ‘with my servant whom I…”
- `colossians/chapter-1.json` `.commentary.sections[1].paragraphs[1]`: Psalm, “I will also appoint him my firstborn, the highest of the kin…”
- `colossians/chapter-1.json` `.lexicon[1].insight`: Psalm, “I will also appoint him my firstborn, the highest of the kin…”
- `deuteronomy/chapter-11.json` `.commentary.ntConnection.paragraphs[0]`: Joel, “Be glad then, you children of Zion, and rejoice in Yahweh yo…”
- `john/chapter-15.json` `.scripture[24].understanding`: Psalm, “They hated me without a cause…”
- `luke/chapter-19.json` `.commentary.ntConnection.paragraphs[0]`: Ezekiel, “I myself will search for my sheep, and will seek them out… I…”
- `romans/chapter-3.json` `.commentary.sections[1].paragraphs[1]`: Habakkuk, “Your eyes are too pure to look on evil; you cannot tolerate …”
- `romans/chapter-3.json` `.commentary.ntConnection.paragraphs[0]`: Habakkuk, “will certainly come and will not delay…”
- `zechariah/chapter-10.json` `.commentary.ntConnection.paragraphs[0]`: Psalm, “the stone which the builders rejected has become the corners…”
- `zechariah/chapter-10.json` `.commentary.ntConnection.paragraphs[0]`: Isaiah, “hang all the glory of his father’s house…”
- `zechariah/chapter-10.json` `.lexicon[2].insight`: Isaiah, “they will hang on him all the glory of his father’s house…”
- `zechariah/chapter-6.json` `.commentary.ntConnection.paragraphs[0]`: Psalm, “Yahweh says to my Lord, ‘Sit at my right hand’… Yahweh has s…”
- `zechariah/chapter-6.json` `.lexicon[3].insight`: Isaiah, “like a root out of dry ground…”
