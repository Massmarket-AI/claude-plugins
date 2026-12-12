/**
 * Made-up page and card pairs from client-reply-prep's renderers; regenerate with tests/gen_card_pairs.py --ts there.
 */
export const CARD_PAIRS: Record<string, { page: string; tree: unknown }> = {
"everything":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":72,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"no reply":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote deferred? | — | Deferred: ZZ_q_reason |\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Suggestion: no reply needed\nZZ_no_reply_why.\n\n### Proposed follow-ups\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since the go. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after the go (Thu 11-05 if the go is today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after the go (Fri 11-06 if the go is today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after the go (Mon 11-09 if the go is today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after the go (Tue 11-10 if the go is today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nKeep them, or drop any of them at the go: either way the go closes this package with no reply.\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nDeferred, not carried: the follow-ups keep running, and a client reply starts a new run. Questions: q1 (\"ZZ_q1_quote deferred?\").\nOne go sends all 2 items and schedules 4 follow-ups, then closes this package with no reply. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":52,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote deferred?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"62c4562b"
},
{
"r":[
{
"s":"Deferred: ZZ_q_reason"
}
],
"c":"rp-foot",
"fp":"33e92c69"
}
]
},
{
"r":[
{
"s":"– ",
"c":"rp-mark rp-n rp-icon"
},
{
"s":"Deferred",
"c":"rp-mark rp-n"
}
]
}
]
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⊘ ",
"c":"rp-icon"
},
{
"s":"Suggestion: no reply needed"
}
],
"c":"rp-banner rp-n"
},
{
"r":[
{
"s":"ZZ_no_reply_why."
}
],
"c":"rp-foot",
"fp":"7a10dc0f"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Proposed follow-ups"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since the go. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"bfba30d9"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after the go (Thu 11-05 if the go is today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"89e317db"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after the go (Fri 11-06 if the go is today)"
}
],
"c":"rp-tl-head",
"fp":"0968a492"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after the go (Mon 11-09 if the go is today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"d31260a4"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after the go (Tue 11-10 if the go is today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"0dfe90a9"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Keep them, or drop any of them at the go: either way the go closes this package with no reply."
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"Deferred, not carried: the follow-ups keep running, and a client reply starts a new run. Questions: q1 (\"ZZ_q1_quote deferred?\")."
}
],
"c":"rp-banner rp-warn",
"fp":"89a4cba2"
},
{
"r":[
{
"s":"One go sends all 2 items and schedules 4 follow-ups, then closes this package with no reply. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"1b702373"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"closed no reply":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote deferred? | — | Deferred: ZZ_q_reason |\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Suggestion: no reply needed\nZZ_no_reply_why.\n\n### Proposed follow-ups\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since the go. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after the go (Thu 11-05 if the go is today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after the go (Fri 11-06 if the go is today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after the go (Mon 11-09 if the go is today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after the go (Tue 11-10 if the go is today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nClosed: no reply needed.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":51,
"signer":"Test Signer",
"can_sign":false,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"no reply owed",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote deferred?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"62c4562b"
},
{
"r":[
{
"s":"Deferred: ZZ_q_reason"
}
],
"c":"rp-foot",
"fp":"33e92c69"
}
]
},
{
"r":[
{
"s":"– ",
"c":"rp-mark rp-n rp-icon"
},
{
"s":"Deferred",
"c":"rp-mark rp-n"
}
]
}
]
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⊘ ",
"c":"rp-icon"
},
{
"s":"Suggestion: no reply needed"
}
],
"c":"rp-banner rp-n"
},
{
"r":[
{
"s":"ZZ_no_reply_why."
}
],
"c":"rp-foot",
"fp":"7a10dc0f"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Proposed follow-ups"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since the go. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"bfba30d9"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after the go (Thu 11-05 if the go is today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"89e317db"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after the go (Fri 11-06 if the go is today)"
}
],
"c":"rp-tl-head",
"fp":"0968a492"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after the go (Mon 11-09 if the go is today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"d31260a4"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after the go (Tue 11-10 if the go is today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"0dfe90a9"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"Closed: no reply needed."
}
],
"c":"rp-closing",
"fp":"83289771"
}
]
}
]
}
},
"later messages":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\n#### They sent · Dana · Thu Nov 5, 1:00 PM ET · sms · arrived after these drafts were written\n_An excerpt only._\n> ```text\n> ZZ_nm_excerpt\n> ```\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- New since the drafts were written: ZZ_nm_new.\n- New since the drafts were written.\n_4 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":73,
"signer":"Test Signer",
"can_sign":false,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"They sent · Dana · Thu Nov 5, 1:00 PM ET · sms · arrived after these drafts were written"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"An excerpt only."
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"ZZ_nm_excerpt"
}
],
"c":"rp-body rp-quote",
"fp":"a88fac29"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"New since the drafts were written: ZZ_nm_new."
}
],
"c":"rp-find-what",
"fp":"a0d70ea1"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"New since the drafts were written."
}
],
"c":"rp-find-what",
"fp":"76edc660"
}
]
},
{
"r":[
{
"s":"4 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"Not ready for the go: 2 client message(s) arrived after the drafts were written: fold them in, or say why the drafts already answer them."
}
],
"c":"rp-banner rp-bad"
},
{
"c":"rp-actions",
"k":[
{
"btn":"Fix these first ↗",
"ask":"Fix what blocks package 3f1c9a7e5b2d before the go: 2 client message(s) arrived after the drafts were written: fold them in, or say why the drafts already answer them.",
"c":"rp-btn"
}
]
}
]
}
]
}
},
"ticket check unreadable":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n⛔ The ticket check could not be read. Read the package again before the go.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":68,
"signer":"Test Signer",
"can_sign":false,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"The ticket check could not be read. Read the package again before the go."
}
],
"c":"rp-banner rp-bad"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"Not ready for the go: the ticket check could not be read: read the package again."
}
],
"c":"rp-banner rp-bad"
},
{
"c":"rp-actions",
"k":[
{
"btn":"Fix these first ↗",
"ask":"Fix what blocks package 3f1c9a7e5b2d before the go: the ticket check could not be read: read the package again.",
"c":"rp-btn"
}
]
}
]
}
]
}
},
"sent after the build":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\n**We already wrote to them after these drafts were written.** These 2 emails went after the package was built (Thu Nov 5, 2:00 PM ET): read them and fix the drafts before the go, so the reply does not repeat or contradict them.\n\n#### zz_pm@x.example → dana@x.example · Thu Nov 5, 3:10 PM ET · email we sent\nCc: zz_out_cc@x.example\nSubject: ZZ_out_subject\n> ```text\n> Hi Dana,\n>\n> ZZ_out_words: the booking link is live.\n>\n> ZZ_out_signoff\n> ```\n\n_Quoted history below this point was removed: it starts \"On Thu, Nov 5, 2026 at 11:00 AM Dana Example <dana@x.example> wrote: > ZZ_out_quoted_history\". Source: doc `dddddddd`._\n\n#### one of us → Dana Example <dana@x.example> · Thu Nov 5, 4:30 PM ET · email we sent\nSubject: ZZ_out_second_subject\n_Its words were not read (doc `dddddddd`): read it in the sending mailbox's Sent before the go._\n\n_More of our emails went after these; the JSON read lists the first 20._\n\n_Our emails sent after this package was built could not be read: check the sending mailbox's Sent before the go._\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 2 email(s) we sent after this package was built (newest Thu Nov 5, 4:30 PM ET). Recommend: read them and fix the drafts before the go.\n- Our emails sent after this package was built could not be read. Recommend: check the sending mailbox's Sent before the go.\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n_4 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":85,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"We already wrote to them after these drafts were written. These 2 emails went after the package was built (Thu Nov 5, 2:00 PM ET): read them and fix the drafts before the go, so the reply does not repeat or contradict them.",
"c":"rp-v",
"fp":"2e53ece3"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"zz_pm@x.example → dana@x.example · Thu Nov 5, 3:10 PM ET · email we sent"
}
],
"c":"rp-tag rp-tag-out",
"fp":"a021bff2"
},
{
"r":[
{
"s":"Cc: zz_out_cc@x.example"
}
],
"c":"rp-foot",
"fp":"ced59231"
},
{
"r":[
{
"s":"Subject: ZZ_out_subject"
}
],
"c":"rp-foot",
"fp":"ed9ca25d"
},
{
"r":[
{
"s":"Hi Dana,\n\nZZ_out_words: the booking link is live.\n\nZZ_out_signoff"
}
],
"c":"rp-body rp-quote rp-said-words",
"fp":"57f5feb7"
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Thu, Nov 5, 2026 at 11:00 AM Dana Example <dana@x.example> wrote: > ZZ_out_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"f45c84ed"
}
]
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"one of us → Dana Example <dana@x.example> · Thu Nov 5, 4:30 PM ET · email we sent"
}
],
"c":"rp-tag rp-tag-out",
"fp":"141de368"
},
{
"r":[
{
"s":"Subject: ZZ_out_second_subject"
}
],
"c":"rp-foot",
"fp":"0b3ca5b0"
},
{
"r":[
{
"s":"Its words were not read (doc dddddddd): read it in the sending mailbox's Sent before the go."
}
],
"c":"rp-foot",
"fp":"9130725a"
}
]
},
{
"r":[
{
"s":"More of our emails went after these; the JSON read lists the first 20."
}
],
"c":"rp-foot",
"fp":"1369797d"
},
{
"r":[
{
"s":"Our emails sent after this package was built could not be read: check the sending mailbox's Sent before the go."
}
],
"c":"rp-foot",
"fp":"e48a70df"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"2 email(s) we sent after this package was built (newest Thu Nov 5, 4:30 PM ET)."
}
],
"c":"rp-find-what",
"fp":"41dd5897"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"read them and fix the drafts before the go.",
"c":"rp-v",
"fp":"60d75f48"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Our emails sent after this package was built could not be read."
}
],
"c":"rp-find-what",
"fp":"bdaf6682"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"check the sending mailbox's Sent before the go.",
"c":"rp-v",
"fp":"fc0cef2e"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"r":[
{
"s":"4 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"html email":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\n<!doctype html><html><head><title>ZZ_html_title</title><style>p{color:red}</style></head><body><p>Hi Dana &amp; team, yes ZZ_answer.</p><p>The <a href=\"https://x.example/zz_book\">booking link</a> is <b>live</b>.</p><ul><li>ZZ_html_first</li><li>ZZ_html_second</li></ul></body></html>\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":72,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana & team, yes ZZ_answer.\n\nThe booking link (https://x.example/zz_book) is live.\n\n- ZZ_html_first\n- ZZ_html_second"
}
],
"c":"rp-body rp-mail-body",
"fp":"2a75a92c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"follow-ups live":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":72,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"follow-ups switched off":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nSwitched off: none of these steps will send while follow-ups are switched off. The go still schedules them, so chase by hand.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":72,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Switched off: none of these steps will send while follow-ups are switched off. The go still schedules them, so chase by hand."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"source links":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":72,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"Open email",
"c":"rp-btn rp-btn-s",
"href":"https://mail.google.com/mail/u/support@letaidothehardwork.com/#all/zz"
}
],
"c":"rp-src"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Fireflies",
"c":"rp-btn rp-btn-s",
"href":"https://app.fireflies.ai/view/zz"
}
],
"c":"rp-src"
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"tickets from the call":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n### Tickets from the call: give each a due date or drop it\n- `eeeeeeee` ZZ_call_ticket_one · owner zz_owner@example.com · clock Tue Nov 10, 10:00 AM ET\n- `eeeeeeee` ZZ_call_ticket_two · owner none\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":74,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Tickets from the call: give each a due date or drop it"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"eeeeeeee ZZ_call_ticket_one · owner zz_owner@example.com · clock Tue Nov 10, 10:00 AM ET"
}
],
"c":"rp-qa",
"fp":"5d9792e8"
},
{
"r":[
{
"s":"eeeeeeee ZZ_call_ticket_two · owner none"
}
],
"c":"rp-qa",
"fp":"f005c1e6"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"tickets from the call, all decided":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n### Tickets from the call: give each a due date or drop it\n_All decided._\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":73,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Tickets from the call: give each a due date or drop it"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"All decided."
}
],
"c":"rp-foot",
"fp":"011baec2"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"tickets from the call, unread":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n### Tickets from the call: give each a due date or drop it\n⛔ The tickets from the call could not be read. Read the package again before the go.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":73,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Tickets from the call: give each a due date or drop it"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⛔ The tickets from the call could not be read. Read the package again before the go."
}
],
"c":"rp-foot",
"fp":"fec8f699"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"tickets from the call, ticket check off":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### Tickets from the call: give each a due date or drop it\n- `eeeeeeee` ZZ_call_ticket_one · owner zz_owner@example.com\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":69,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Tickets from the call: give each a due date or drop it"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"eeeeeeee ZZ_call_ticket_one · owner zz_owner@example.com"
}
],
"c":"rp-qa",
"fp":"685d19ab"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"quotes":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### What the quote says\n\n#### ZZ_d1_attach.pdf · on 1. ZZ_d1_title\nZZ_quote_source_line from quote record ZZ-Q1 version 2.\nZZ_quote_invoice_line INV-000001.\nTable: ZZ_table_one · Build\n| # | Line | Hours | Amount |\n|---|---|---|---|\n| 1 | ZZ_row_one \\| with a bar | 8 h | $1,997 |\n| 2 | ZZ_row_two | — | — |\n| — | ZZ_row_subtotal | 8 h | $1,997 |\n| # | Line | Hours | Amount |\n|---|---|---|---|\n| 3 | ZZ_row_three | 2.5 h | $622 |\n_4 more rows are in the PDF._\nZZ_quote_total 10.5 h, $2,619\n✅ ZZ_quote_check_ok\n\n#### ZZ_second.pdf · on 1. ZZ_d1_title\nZZ_unreadable_source\nZZ_unreadable_invoice\n⚠️ ZZ_quote_check_warn\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":99,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec rp-quotes",
"k":[
{
"r":[
{
"s":"What the quote says"
}
],
"c":"rp-h"
},
{
"c":"rp-quote",
"k":[
{
"r":[
{
"s":"ZZ_d1_attach.pdf · on 1. ZZ_d1_title"
}
],
"c":"rp-quote-head",
"fp":"04f5de15"
},
{
"r":[
{
"s":"ZZ_quote_source_line from quote record ZZ-Q1 version 2."
}
],
"c":"rp-quote-src",
"fp":"c4d3e53f"
},
{
"r":[
{
"s":"ZZ_quote_invoice_line INV-000001."
}
],
"c":"rp-quote-inv",
"fp":"b654a104"
},
{
"r":[
{
"s":"Table: ZZ_table_one · Build"
}
],
"c":"rp-quote-tt",
"fp":"7db340c8"
},
{
"c":"rp-quote-row",
"k":[
{
"r":[
{
"s":"1"
}
],
"c":"rp-quote-no",
"fp":"340ca71c"
},
{
"r":[
{
"s":"ZZ_row_one | with a bar"
}
],
"c":"rp-quote-line",
"fp":"4d57ea8d"
},
{
"r":[
{
"s":"8 h"
}
],
"c":"rp-quote-hours",
"fp":"f577bc37"
},
{
"r":[
{
"s":"$1,997"
}
],
"c":"rp-quote-amt",
"fp":"43fa7ef9"
}
]
},
{
"c":"rp-quote-row",
"k":[
{
"r":[
{
"s":"2"
}
],
"c":"rp-quote-no",
"fp":"370cabd5"
},
{
"r":[
{
"s":"ZZ_row_two"
}
],
"c":"rp-quote-line",
"fp":"b9e171df"
},
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-hours",
"fp":"e58c2df1"
},
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-amt",
"fp":"e58c2df1"
}
]
},
{
"c":"rp-quote-row rp-quote-sub",
"k":[
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-no",
"fp":"e58c2df1"
},
{
"r":[
{
"s":"ZZ_row_subtotal"
}
],
"c":"rp-quote-line",
"fp":"e3daef4b"
},
{
"r":[
{
"s":"8 h"
}
],
"c":"rp-quote-hours",
"fp":"f577bc37"
},
{
"r":[
{
"s":"$1,997"
}
],
"c":"rp-quote-amt",
"fp":"43fa7ef9"
}
]
},
{
"c":"rp-quote-row",
"k":[
{
"r":[
{
"s":"3"
}
],
"c":"rp-quote-no",
"fp":"360caa42"
},
{
"r":[
{
"s":"ZZ_row_three"
}
],
"c":"rp-quote-line",
"fp":"d26da155"
},
{
"r":[
{
"s":"2.5 h"
}
],
"c":"rp-quote-hours",
"fp":"bb47a2f4"
},
{
"r":[
{
"s":"$622"
}
],
"c":"rp-quote-amt",
"fp":"e51b6b3f"
}
]
},
{
"r":[
{
"s":"4 more rows are in the PDF."
}
],
"c":"rp-quote-more",
"fp":"c148e08b"
},
{
"r":[
{
"s":"ZZ_quote_total 10.5 h, $2,619"
}
],
"c":"rp-quote-total",
"fp":"bd5c7c83"
},
{
"r":[
{
"s":"✅ ZZ_quote_check_ok"
}
],
"c":"rp-quote-check rp-ok",
"fp":"ffe328b1"
}
]
},
{
"c":"rp-quote",
"k":[
{
"r":[
{
"s":"ZZ_second.pdf · on 1. ZZ_d1_title"
}
],
"c":"rp-quote-head",
"fp":"e034e246"
},
{
"r":[
{
"s":"ZZ_unreadable_source"
}
],
"c":"rp-quote-src",
"fp":"ac74a19b"
},
{
"r":[
{
"s":"ZZ_unreadable_invoice"
}
],
"c":"rp-quote-inv",
"fp":"6cde7cfd"
},
{
"r":[
{
"s":"⚠️ ZZ_quote_check_warn"
}
],
"c":"rp-quote-check rp-warn",
"fp":"befbc248"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"date moves":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n### Date moves\n- Ticket aaaaaaaa \"ZZ_ticket_title\": Thu Nov 12 → Mon Nov 16 (ZZ_move_reason_one). Source: ZZ_move_call_title, Nov 10: \"ZZ_move_call_quote push it to Monday\"\n- Phase 2 \"ZZ_phase_title\": none → Tue Nov 17 (ZZ_move_reason_two). Source: this email: \"ZZ_move_email_quote\"\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":74,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Date moves"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"Ticket aaaaaaaa \"ZZ_ticket_title\": Thu Nov 12 → Mon Nov 16 (ZZ_move_reason_one). Source: ZZ_move_call_title, Nov 10: \"ZZ_move_call_quote push it to Monday\""
}
],
"c":"rp-qa rp-move",
"fp":"4a62985a"
},
{
"r":[
{
"s":"Phase 2 \"ZZ_phase_title\": none → Tue Nov 17 (ZZ_move_reason_two). Source: this email: \"ZZ_move_email_quote\""
}
],
"c":"rp-qa rp-move",
"fp":"9a206882"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"date moves, ticket check off":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### Date moves\n- Ticket aaaaaaaa \"ZZ_ticket_title\": Thu Nov 12 → Mon Nov 16 (ZZ_move_reason_one). Source: ZZ_move_call_title, Nov 10: \"ZZ_move_call_quote push it to Monday\"\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":69,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Date moves"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"Ticket aaaaaaaa \"ZZ_ticket_title\": Thu Nov 12 → Mon Nov 16 (ZZ_move_reason_one). Source: ZZ_move_call_title, Nov 10: \"ZZ_move_call_quote push it to Monday\""
}
],
"c":"rp-qa rp-move",
"fp":"4a62985a"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"answered":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n- Ticket aaaaaaaa \"ZZ_answered_title\": closes on send — answered by: \"ZZ_answered_quote: the login redirect is fixed.\"\n\n⛔ 1 of 3 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":73,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"Ticket aaaaaaaa \"ZZ_answered_title\": closes on send — answered by: \"ZZ_answered_quote: the login redirect is fixed.\""
}
],
"c":"rp-qa rp-answered",
"fp":"acd46b9b"
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 3 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"every ticket answered":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n- Ticket aaaaaaaa \"ZZ_answered_title\": closes on send — answered by: \"ZZ_answered_quote: the login redirect is fixed.\"\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":69,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"Ticket aaaaaaaa \"ZZ_answered_title\": closes on send — answered by: \"ZZ_answered_quote: the login redirect is fixed.\""
}
],
"c":"rp-qa rp-answered",
"fp":"acd46b9b"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"quotes, revised":{
"page":"## ZZ_client (Dana) · reply package · Package `7d0a4e6c2b9f`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### What the quote says\n\n#### ZZ_d1_attach.pdf · on 1. ZZ_d1_title\nZZ_quote_source_line from quote record ZZ-Q1 version 2.\nZZ_quote_invoice_line INV-000001.\nTable: ZZ_table_one · Build\n| # | Line | Hours | Amount |\n|---|---|---|---|\n| 1 | ZZ_row_one \\| with a bar | 8 h | $2,497 |\n| 2 | ZZ_row_two | — | — |\n| — | ZZ_row_subtotal | 8 h | $1,997 |\n| # | Line | Hours | Amount |\n|---|---|---|---|\n| 3 | ZZ_row_three | 2.5 h | $622 |\n_4 more rows are in the PDF._\nZZ_quote_total 10.5 h, $3,119\n✅ ZZ_quote_check_ok\n\n#### ZZ_second.pdf · on 1. ZZ_d1_title\nZZ_unreadable_source\nZZ_unreadable_invoice\n⚠️ ZZ_quote_check_warn\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `7d0a4e6c2b9f`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"7d0a4e6c2b9f4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"7d0a4e6c2b9f",
"blocks":99,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"7d0a4e6c2b9f",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 7d0a4e6c2b9f in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec rp-quotes",
"k":[
{
"r":[
{
"s":"What the quote says"
}
],
"c":"rp-h"
},
{
"c":"rp-quote",
"k":[
{
"r":[
{
"s":"ZZ_d1_attach.pdf · on 1. ZZ_d1_title"
}
],
"c":"rp-quote-head",
"fp":"04f5de15"
},
{
"r":[
{
"s":"ZZ_quote_source_line from quote record ZZ-Q1 version 2."
}
],
"c":"rp-quote-src",
"fp":"c4d3e53f"
},
{
"r":[
{
"s":"ZZ_quote_invoice_line INV-000001."
}
],
"c":"rp-quote-inv",
"fp":"b654a104"
},
{
"r":[
{
"s":"Table: ZZ_table_one · Build"
}
],
"c":"rp-quote-tt",
"fp":"7db340c8"
},
{
"c":"rp-quote-row",
"k":[
{
"r":[
{
"s":"1"
}
],
"c":"rp-quote-no",
"fp":"340ca71c"
},
{
"r":[
{
"s":"ZZ_row_one | with a bar"
}
],
"c":"rp-quote-line",
"fp":"4d57ea8d"
},
{
"r":[
{
"s":"8 h"
}
],
"c":"rp-quote-hours",
"fp":"f577bc37"
},
{
"r":[
{
"s":"$2,497"
}
],
"c":"rp-quote-amt",
"fp":"5ed91463"
}
]
},
{
"c":"rp-quote-row",
"k":[
{
"r":[
{
"s":"2"
}
],
"c":"rp-quote-no",
"fp":"370cabd5"
},
{
"r":[
{
"s":"ZZ_row_two"
}
],
"c":"rp-quote-line",
"fp":"b9e171df"
},
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-hours",
"fp":"e58c2df1"
},
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-amt",
"fp":"e58c2df1"
}
]
},
{
"c":"rp-quote-row rp-quote-sub",
"k":[
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-no",
"fp":"e58c2df1"
},
{
"r":[
{
"s":"ZZ_row_subtotal"
}
],
"c":"rp-quote-line",
"fp":"e3daef4b"
},
{
"r":[
{
"s":"8 h"
}
],
"c":"rp-quote-hours",
"fp":"f577bc37"
},
{
"r":[
{
"s":"$1,997"
}
],
"c":"rp-quote-amt",
"fp":"43fa7ef9"
}
]
},
{
"c":"rp-quote-row",
"k":[
{
"r":[
{
"s":"3"
}
],
"c":"rp-quote-no",
"fp":"360caa42"
},
{
"r":[
{
"s":"ZZ_row_three"
}
],
"c":"rp-quote-line",
"fp":"d26da155"
},
{
"r":[
{
"s":"2.5 h"
}
],
"c":"rp-quote-hours",
"fp":"bb47a2f4"
},
{
"r":[
{
"s":"$622"
}
],
"c":"rp-quote-amt",
"fp":"e51b6b3f"
}
]
},
{
"r":[
{
"s":"4 more rows are in the PDF."
}
],
"c":"rp-quote-more",
"fp":"c148e08b"
},
{
"r":[
{
"s":"ZZ_quote_total 10.5 h, $3,119"
}
],
"c":"rp-quote-total",
"fp":"d153a7f1"
},
{
"r":[
{
"s":"✅ ZZ_quote_check_ok"
}
],
"c":"rp-quote-check rp-ok",
"fp":"ffe328b1"
}
]
},
{
"c":"rp-quote",
"k":[
{
"r":[
{
"s":"ZZ_second.pdf · on 1. ZZ_d1_title"
}
],
"c":"rp-quote-head",
"fp":"e034e246"
},
{
"r":[
{
"s":"ZZ_unreadable_source"
}
],
"c":"rp-quote-src",
"fp":"ac74a19b"
},
{
"r":[
{
"s":"ZZ_unreadable_invoice"
}
],
"c":"rp-quote-inv",
"fp":"6cde7cfd"
},
{
"r":[
{
"s":"⚠️ ZZ_quote_check_warn"
}
],
"c":"rp-quote-check rp-warn",
"fp":"befbc248"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 7d0a4e6c2b9f."
}
],
"c":"rp-closing",
"fp":"3a620b7f"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"7d0a4e6c2b9f",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"quotes, columns":{
"page":"## Example Builders (Sam Example) · reply package · Package `c0ffee302000`\n\n### Every question answered?\nThey asked no questions (checked).\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Fri Nov 6, 11:00 AM ET\nThe package's note of it: Sent the plan\n\n### Their message\n\n#### They sent · Sam Example <sam@builders.example> · Mon Nov 9, 8:30 AM ET · email\nSubject: The price\n> ```text\n> Hi Pat,\n>\n> What does the build come to?\n>\n> Sam\n> ```\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\n\n#### 1. Reply to Sam: the build quote\n**Proposed:** goes at the go\n**To:** sam@builders.example · **Cc:** rob@massmarket.ai · **Subject:** Re: The price · **From:** support@letaidothehardwork.com · **Channel:** gmail · hash `333333333333`\n```text\nHi Sam,\n\nThe pricing page is attached.\n\nThanks,\nPat\n```\n\n### What the quote says\n\n#### Pricing-Page.pdf · on 1. Reply to Sam: the build quote\nRead from the PDF's own text: no quote record or worksheet holds it, so check each figure against the PDF.\nInvoice: none named in the PDF.\nTable: # · Line · Estimate · Fixes (25%) · Hours · Milestone\n| # | Line | Estimate | Fixes (25%) | Hours | Milestone |\n|---|---|---|---|---|---|\n| Phase 1 · the build | — | — | — | — | — |\n| 1 | Booking flow \\| two calendars | 1.5 | 0.375 | 1.875 | M1 |\n| 2 | Missed-call text-back | 0.5 | 0.125 | 0.625 | M2 |\n| — | Build | 2 | 0.5 | 2.5 | — |\nTable: Optional · Estimate · Hours · With the build · On its own\n| Optional | Estimate | Hours | With the build | On its own |\n|---|---|---|---|---|\n| Review requests | 0.5 | 0.625 | $50 | $75 |\n| A row the PDF left short | 4 | — | — | — |\n_3 more rows are in the PDF._\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n_No team post in this package._\n\n### Links\n- Draft 1 attachment: `reply-drafts/zz/Pricing-Page.pdf`\n\n### Findings\n_Nothing for Rob to decide._\n\nOne go sends 1 item. Package `c0ffee302000`.\n",
"tree":{
"v":1,
"package_id":"f7f7f7f7-0000-4000-8000-000000000302",
"project_id":"99999999-0000-4000-8000-000000000302",
"client":"Example Builders (Sam Example)",
"package_sha256":"c0ffee3020000000000000000000000000000000000000000000000000000000",
"label":"c0ffee302000",
"blocks":63,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"EB"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Example Builders (Sam Example)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"c0ffee302000",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Amber",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"✋ ",
"c":"rp-chip rp-n rp-icon"
},
{
"s":"picked up",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They asked no questions (checked)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Fri Nov 6, 11:00 AM ET"
}
],
"c":"rp-tag rp-tag-out",
"fp":"98430689"
},
{
"r":[
{
"s":"The package's note of it: Sent the plan"
}
],
"c":"rp-foot",
"fp":"6900fb4a"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"The price",
"c":"rp-subj",
"fp":"308e0081"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"SE"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Sam Example <sam@builders.example>"
}
],
"c":"rp-from",
"fp":"97ca3a37"
}
]
},
{
"r":[
{
"s":"Mon Nov 9, 8:30 AM ET · email"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Pat,\n\nWhat does the build come to?\n\nSam"
}
],
"c":"rp-body rp-mail-body",
"fp":"8c94ccbe"
}
]
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"1. Reply to Sam: the build quote"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"Re: The price",
"c":"rp-subj",
"fp":"a2ca4be4"
},
{
"s":" "
},
{
"s":"333333333333",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"SL"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"support@letaidothehardwork.com"
}
],
"c":"rp-from",
"fp":"a852e9ba"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"sam@builders.example",
"c":"rp-v",
"fp":"57297ca4"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"rob@massmarket.ai",
"c":"rp-v",
"fp":"6b6fbdfc"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"Pricing-Page.pdf",
"c":"rp-v",
"fp":"bd00bd87"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Sam,\n\nThe pricing page is attached.\n\nThanks,\nPat"
}
],
"c":"rp-body rp-mail-body",
"fp":"cb28d1a1"
}
]
}
]
},
{
"c":"rp-sec rp-quotes",
"k":[
{
"r":[
{
"s":"What the quote says"
}
],
"c":"rp-h"
},
{
"c":"rp-quote",
"k":[
{
"r":[
{
"s":"Pricing-Page.pdf · on 1. Reply to Sam: the build quote"
}
],
"c":"rp-quote-head",
"fp":"9ab5a14d"
},
{
"r":[
{
"s":"Read from the PDF's own text: no quote record or worksheet holds it, so check each figure against the PDF."
}
],
"c":"rp-quote-src",
"fp":"44cccf5e"
},
{
"r":[
{
"s":"Invoice: none named in the PDF."
}
],
"c":"rp-quote-inv",
"fp":"859a8d39"
},
{
"r":[
{
"s":"Table: # · Line · Estimate · Fixes (25%) · Hours · Milestone"
}
],
"c":"rp-quote-tt",
"fp":"ed4515f0"
},
{
"c":"rp-quote-cols",
"k":[
{
"r":[
{
"s":"#"
}
],
"c":"rp-quote-colhead",
"fp":"260c9112"
},
{
"r":[
{
"s":"Line"
}
],
"c":"rp-quote-colhead",
"fp":"9808f547"
},
{
"r":[
{
"s":"Estimate"
}
],
"c":"rp-quote-colhead",
"fp":"2649bd57"
},
{
"r":[
{
"s":"Fixes (25%)"
}
],
"c":"rp-quote-colhead",
"fp":"efebdf0b"
},
{
"r":[
{
"s":"Hours"
}
],
"c":"rp-quote-colhead",
"fp":"ab34e1d4"
},
{
"r":[
{
"s":"Milestone"
}
],
"c":"rp-quote-colhead",
"fp":"11d6f91d"
}
]
},
{
"c":"rp-quote-row rp-quote-gridrow rp-quote-sub",
"k":[
{
"r":[
{
"s":"Phase 1 · the build"
}
],
"c":"rp-quote-cell",
"fp":"7efabd55"
},
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-cell",
"fp":"e58c2df1"
},
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-cell",
"fp":"e58c2df1"
},
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-cell",
"fp":"e58c2df1"
},
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-cell",
"fp":"e58c2df1"
},
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-cell",
"fp":"e58c2df1"
}
]
},
{
"c":"rp-quote-row rp-quote-gridrow",
"k":[
{
"r":[
{
"s":"1"
}
],
"c":"rp-quote-cell",
"fp":"340ca71c"
},
{
"r":[
{
"s":"Booking flow | two calendars"
}
],
"c":"rp-quote-cell",
"fp":"7850334d"
},
{
"r":[
{
"s":"1.5"
}
],
"c":"rp-quote-cell",
"fp":"e8421739"
},
{
"r":[
{
"s":"0.375"
}
],
"c":"rp-quote-cell",
"fp":"901b6940"
},
{
"r":[
{
"s":"1.875"
}
],
"c":"rp-quote-cell",
"fp":"d8070b36"
},
{
"r":[
{
"s":"M1"
}
],
"c":"rp-quote-cell",
"fp":"13df878b"
}
]
},
{
"c":"rp-quote-row rp-quote-gridrow",
"k":[
{
"r":[
{
"s":"2"
}
],
"c":"rp-quote-cell",
"fp":"370cabd5"
},
{
"r":[
{
"s":"Missed-call text-back"
}
],
"c":"rp-quote-cell",
"fp":"9a647416"
},
{
"r":[
{
"s":"0.5"
}
],
"c":"rp-quote-cell",
"fp":"5480b4d2"
},
{
"r":[
{
"s":"0.125"
}
],
"c":"rp-quote-cell",
"fp":"7a71844b"
},
{
"r":[
{
"s":"0.625"
}
],
"c":"rp-quote-cell",
"fp":"b4374ee6"
},
{
"r":[
{
"s":"M2"
}
],
"c":"rp-quote-cell",
"fp":"14df891e"
}
]
},
{
"c":"rp-quote-row rp-quote-gridrow rp-quote-sub",
"k":[
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-cell",
"fp":"e58c2df1"
},
{
"r":[
{
"s":"Build"
}
],
"c":"rp-quote-cell",
"fp":"95967543"
},
{
"r":[
{
"s":"2"
}
],
"c":"rp-quote-cell",
"fp":"370cabd5"
},
{
"r":[
{
"s":"0.5"
}
],
"c":"rp-quote-cell",
"fp":"5480b4d2"
},
{
"r":[
{
"s":"2.5"
}
],
"c":"rp-quote-cell",
"fp":"2b1e137c"
},
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-cell",
"fp":"e58c2df1"
}
]
},
{
"r":[
{
"s":"Table: Optional · Estimate · Hours · With the build · On its own"
}
],
"c":"rp-quote-tt",
"fp":"8233c462"
},
{
"c":"rp-quote-cols",
"k":[
{
"r":[
{
"s":"Optional"
}
],
"c":"rp-quote-colhead",
"fp":"fdd15019"
},
{
"r":[
{
"s":"Estimate"
}
],
"c":"rp-quote-colhead",
"fp":"2649bd57"
},
{
"r":[
{
"s":"Hours"
}
],
"c":"rp-quote-colhead",
"fp":"ab34e1d4"
},
{
"r":[
{
"s":"With the build"
}
],
"c":"rp-quote-colhead",
"fp":"35aa8552"
},
{
"r":[
{
"s":"On its own"
}
],
"c":"rp-quote-colhead",
"fp":"ff32a856"
}
]
},
{
"c":"rp-quote-row rp-quote-gridrow",
"k":[
{
"r":[
{
"s":"Review requests"
}
],
"c":"rp-quote-cell",
"fp":"ba43ec4d"
},
{
"r":[
{
"s":"0.5"
}
],
"c":"rp-quote-cell",
"fp":"5480b4d2"
},
{
"r":[
{
"s":"0.625"
}
],
"c":"rp-quote-cell",
"fp":"b4374ee6"
},
{
"r":[
{
"s":"$50"
}
],
"c":"rp-quote-cell",
"fp":"4d7cc3e6"
},
{
"r":[
{
"s":"$75"
}
],
"c":"rp-quote-cell",
"fp":"5e78617b"
}
]
},
{
"c":"rp-quote-row rp-quote-gridrow",
"k":[
{
"r":[
{
"s":"A row the PDF left short"
}
],
"c":"rp-quote-cell",
"fp":"9d822d90"
},
{
"r":[
{
"s":"4"
}
],
"c":"rp-quote-cell",
"fp":"310ca263"
},
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-cell",
"fp":"e58c2df1"
},
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-cell",
"fp":"e58c2df1"
},
{
"r":[
{
"s":"—"
}
],
"c":"rp-quote-cell",
"fp":"e58c2df1"
}
]
},
{
"r":[
{
"s":"3 more rows are in the PDF."
}
],
"c":"rp-quote-more",
"fp":"7b64246a"
}
]
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"No team post in this package."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"Nothing for Rob to decide."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"Draft 1 attachment: reply-drafts/zz/Pricing-Page.pdf"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends 1 item. Package c0ffee302000."
}
],
"c":"rp-closing",
"fp":"d2282732"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"c0ffee302000",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"linkedin reply":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ⚠️ answer text not found (revised?) |\n\n⛔ 1 of 1 not answered in the drafts as they stand.\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Rob Eason · Wed Nov 4, 9:05 AM ET · linkedin\n> ```text\n> ZZ_li_our_turn: would Thursday suit you?\n> ```\n\n### Their message\n\n#### They sent · Dana Example · Thu Nov 5, 11:41 AM ET · linkedin\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_li_their_turn: Thursday works, what time?\n> ```\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 6. ZZ_li_reply_title\n**Proposed:** goes at the go\n**Kind:** Other · **channel:** linkedin_message · **seat:** rob · **seat_owner:** rob@massmarket.ai · **unipile_account_id:** test-account-0001 · **chat_id:** test-chat-0001 · **lead_id:** test-lead-0001 · hash `a1a1a1a1a1a1`\n```text\nHi Dana,\n\nZZ_li_reply_body: yes, Thursday works.\n\nRob\n```\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from Dana since the go. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. LinkedIn message · 2 business days after the go (Thu 11-05 if the go is today) · Rob's seat**\nTo: the same LinkedIn chat (test-chat-0001)\nMessage:\n> ```text\n> ZZ_li_followup_body: still good for Thursday?\n> ```\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 3 items now and schedules 1 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":35,
"signer":"Test Signer",
"can_sign":false,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"answer text not found (revised?)",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 1 not answered in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Rob Eason · Wed Nov 4, 9:05 AM ET · linkedin"
}
],
"c":"rp-tag rp-tag-out",
"fp":"8d482513"
},
{
"r":[
{
"s":"ZZ_li_our_turn: would Thursday suit you?"
}
],
"c":"rp-body rp-quote rp-said-words",
"fp":"ce654536"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"Dana Example · linkedin"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-in",
"k":[
{
"r":[
{
"s":"ZZ_li_their_turn: Thursday works, what time?"
}
],
"c":"rp-bub rp-bub-in",
"fp":"d355bbb6"
},
{
"r":[
{
"s":"Dana Example · Thu Nov 5, 11:41 AM ET"
}
],
"c":"rp-bmeta"
}
]
}
]
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"6. ZZ_li_reply_title "
},
{
"s":"a1a1a1a1a1a1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Other · channel: linkedin_message · seat: rob · seat_owner: rob@massmarket.ai · unipile_account_id: test-account-0001 · chat_id: test-chat-0001 · lead_id: test-lead-0001"
}
],
"c":"rp-foot",
"fp":"4c2f96de"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"LinkedIn · rob seat"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"Hi Dana,\n\nZZ_li_reply_body: yes, Thursday works.\n\nRob"
}
],
"c":"rp-bub rp-bub-out",
"fp":"1bbcce7e"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from Dana since the go. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"fc829093"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. LinkedIn message · 2 business days after the go (Thu 11-05 if the go is today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"518fe906"
},
{
"r":[
{
"s":"To: the same LinkedIn chat (test-chat-0001)"
}
],
"c":"rp-foot",
"fp":"acb7f2b5"
},
{
"r":[
{
"s":"ZZ_li_followup_body: still good for Thursday?"
}
],
"c":"rp-body rp-quote",
"fp":"b05b78be"
}
]
}
]
}
]
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 3 items now and schedules 1 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"be2ef5ba"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"Not ready for the go: 1 of 1 questions are not answered in the drafts."
}
],
"c":"rp-banner rp-bad"
},
{
"c":"rp-actions",
"k":[
{
"btn":"Fix these first ↗",
"ask":"Fix what blocks package 3f1c9a7e5b2d before the go: 1 of 1 questions are not answered in the drafts.",
"c":"rp-btn"
}
]
}
]
}
]
}
},
"rob's mail, plan not approved":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** (none) · **Subject:** ZZ_d1_subject · **From:** rob@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":72,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"RM"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"rob@massmarket.ai"
}
],
"c":"rp-from",
"fp":"6b6fbdfc"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"rob's mail, plan approved":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW only records this for now (observe). Get it before the go anyway.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** support@letaidothehardwork.com · **Subject:** ZZ_d1_subject · **From:** rob@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":72,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW only records this for now (observe). Get it before the go anyway."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"RM"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"rob@massmarket.ai"
}
],
"c":"rp-from",
"fp":"6b6fbdfc"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"support@letaidothehardwork.com",
"c":"rp-v",
"fp":"a852e9ba"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
},
"ticket gap under enforce, a teammate":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW refuses a teammate's send of this reply until each one has it. Rob's own sends are exempt.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":72,
"signer":"Test Signer",
"can_sign":false,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW refuses a teammate's send of this reply until each one has it. Rob's own sends are exempt."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"Not ready for the go: 1 open ticket(s) have no ETA, proof or named wait."
}
],
"c":"rp-banner rp-bad"
},
{
"c":"rp-actions",
"k":[
{
"btn":"Fix these first ↗",
"ask":"Fix what blocks package 3f1c9a7e5b2d before the go: 1 open ticket(s) have no ETA, proof or named wait.",
"c":"rp-btn"
}
]
}
]
}
]
}
},
"ticket gap under enforce, rob's machine":{
"page":"## ZZ_client (Dana) · reply package · Package `3f1c9a7e5b2d`\n\n### Every question answered?\n| # | They asked | Our reply says | |\n|---|---|---|---|\n| 1 | ZZ_q1_quote is it live? | \"yes ZZ_answer\" | ✅ |\n\n### ETA or proof for every open ticket?\n| # | Ticket | Owner | The reply gives | Our reply says |\n|---|---|---|---|---|\n| 1 | `aaaaaaaa` ZZ_ticket_title | zz_owner@massmarket.ai | ETA Thu Nov 12, 3 h | \"ZZ_ticket_quote\" |\n| 2 | `aaaaaaaa` ZZ_ticket2_title | zz_owner2@massmarket.ai | ⛔ Missing | — |\n\n⛔ 1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand.\nOW refuses a teammate's send of this reply until each one has it. Rob's own sends are exempt.\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 7:00 AM ET · email\nThe package's note of it: ZZ_went_out_what\n\n### Their message\n\n#### They sent · ZZ_inb_from · Thu Nov 5, 10:00 AM ET · gmail\nTo: zz_inb_to@x.example · Cc: zz_inb_cc@x.example · Subject: ZZ_hdr_subject\n> ```text\n> Hi team, ZZ_inbound_email_words, is it live? And Saturday?\n> ```\n\n_Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc `dddddddd`._\n\n#### They sent · Dana · Thu Nov 5, 11:00 AM ET · call\nTheir words, an excerpt the package stored; the whole document is doc `dddddddd`:\n> ```text\n> ZZ_call_excerpt\n> ```\n\n#### They sent · Dana · Thu Nov 5, 11:20 AM ET · portal\n_Doc `dddddddd` (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary_\n\n**Attachment** (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc `dddddddd`\n\nEarlier messages, already answered by our last reply:\n- Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc `dddddddd`)\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\nZZ_reply_owed_why.\n\n#### 1. ZZ_d1_title\n**Proposed:** goes at the go\n**To:** zz_d1_to@x.example · **Cc:** zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai · **Subject:** ZZ_d1_subject · **From:** zz_d1_from@massmarket.ai · **Channel:** gmail · hash `e1e1e1e1e1e1` · ⚠️ needs Rob's OK\n**The change:** ZZ_d1_diff\n```text\nHi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2.\n```\n\n#### 3. ZZ_d3_title\n**Proposed:** goes at the go\n**Kind:** Text message · **channel:** highlevel_sms · **location_id:** ZZ_d3_location · **contact_id:** ZZ_d3_contact · **to_phone:** +15555550143 · **to_name:** ZZ_d3_name · hash `e3e3e3e3e3e3`\n**The change:** ZZ_d3_diff\n```text\nZZ_d3_sms_body\n```\n\n#### 5. ZZ_d5_title\n_Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again._\n\n### Follow-ups (sent only if they have not replied)\nDry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live.\nCounting from zz_anchor@massmarket.ai's email of Nov 3.\nEach one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups.\nGoal: ZZ_goal_action. Done when: ZZ_goal_done.\n\n**1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread**\nFrom: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai\nSubject: ZZ_fu_subject\n> ```text\n> ZZ_fu_email_body\n> ```\n\n**2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)**\nTo: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142\n> ```text\n> ZZ_fu_sms_body\n> ```\n\n**3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat**\nTo: https://linkedin.example/zz_li\nTranscript:\n> ```text\n> ZZ_fu_voice_body\n> ```\nAudio: not made yet, so this step cannot send. Make it before the go.\n\n**4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied**\nWhy a call: ZZ_fu_call_why\n> ```text\n> ZZ_fu_call_body\n> ```\n\nNot shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send.\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n\n#### 2. ZZ_d2_title\n**Proposed:** goes at the go\n**Channel:** 900000000000000099 · **Must act:** <@900000000000000002> · **FYI:** <@900000000000000004> · **Owners:** `aaaaaaaa` zz_ticket_owner@massmarket.ai · **In reply to:** 900000000000000077 · hash `e2e2e2e2e2e2`\n**The change:** ZZ_d2_diff\n```text\nUpdate from <@900000000000000003> ZZ_d2_body **ZZ_d2_bold**\n```\n\n### Added by the team\n\n#### zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET\n> ```text\n> ZZ_contribution\n> ```\n\n### Other items\n\n#### 4. ZZ_d4_title\n**Proposed:** goes at the go\n**Kind:** HighLevel change · **location_id:** ZZ_d4_location · **thing:** ZZ_d4_thing · hash `e4e4e4e4e4e4`\n**The change:** ZZ_d4_diff\n```text\nZZ_d4_body\n```\n\n### Links\n- ZZ_link_label: https://x.example/zz_link\n- ZZ_source_title: https://x.example/zz_source\n- Draft 1 attachment: `p/zz_attach_path.pdf`\n- Draft 4 document: https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz\n- Draft 4 preview: https://x.example/zz_preview\n- Draft 4 live site: https://x.example/zz_prod\n- Draft 4 before: `zz_before` · after: `zz_after`\n- Draft 5 sent: `zz_sent_ref`\n\n### Findings\n- 1 item(s) added by the team. Recommend: fold them into the client reply before the go.\n- Rob: ZZ_decision. Recommend: ZZ_decision_rec.\n- Only Rob knows: ZZ_fact. Recommend: ZZ_fact_rec.\n- Concession in draft 1 (credit, $50): \"ZZ_concession_text\".\n- Flag (ZZ_flagkind): ZZ_flag.\n_2 more in the JSON read (without format=pickup)._\n\nOne go sends all 4 items now and schedules 4 follow-ups. Package `3f1c9a7e5b2d`.\n",
"tree":{
"v":1,
"package_id":"aaaaaaaa-1111-4222-8333-444444444444",
"project_id":"bbbbbbbb-1111-4222-8333-444444444444",
"client":"ZZ_client (Dana)",
"package_sha256":"3f1c9a7e5b2d4c6a8e0f1a2b3c4d5e6f708192a3b4c5d6e7f8091a2b3c4d5e6f",
"label":"3f1c9a7e5b2d",
"blocks":72,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"ZC"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_client (Dana)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"3f1c9a7e5b2d",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Green",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"prepared",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-note",
"k":[
{
"r":[
{
"s":"ZZ_whats_new"
}
],
"c":"rp-whatsnew",
"fp":"f3dd1078"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"Q1",
"c":"rp-qn"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_q1_quote is it live?"
}
],
"c":"rp-qa rp-qa-them",
"fp":"10a5091d"
},
{
"r":[
{
"s":"yes ZZ_answer"
}
],
"c":"rp-qa rp-qa-us",
"fp":"006fbc6b"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"answered",
"c":"rp-mark rp-ok"
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"ETA or proof for every open ticket?"
}
],
"c":"rp-h"
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket_title"
}
],
"c":"rp-qa",
"fp":"004bd9b7"
},
{
"r":[
{
"s":"Owner: zz_owner@massmarket.ai · Reply says: \"ZZ_ticket_quote\""
}
],
"c":"rp-foot",
"fp":"882634e1"
}
]
},
{
"r":[
{
"s":"✓ ",
"c":"rp-mark rp-ok rp-icon"
},
{
"s":"ETA Thu Nov 12, 3 h",
"c":"rp-mark rp-ok"
}
]
}
]
},
{
"c":"rp-q",
"k":[
{
"r":[
{
"s":"aaaaaaaa",
"c":"rp-qn rp-mono"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_ticket2_title"
}
],
"c":"rp-qa",
"fp":"5cafda09"
},
{
"r":[
{
"s":"Owner: zz_owner2@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"a5c4dc20"
}
]
},
{
"r":[
{
"s":"✗ ",
"c":"rp-mark rp-bad rp-icon"
},
{
"s":"Missing",
"c":"rp-mark rp-bad"
}
]
}
]
},
{
"r":[
{
"s":"⛔ ",
"c":"rp-icon"
},
{
"s":"1 of 2 open tickets have no ETA, proof or named wait from their owner in the drafts as they stand."
}
],
"c":"rp-banner rp-bad"
},
{
"r":[
{
"s":"OW refuses a teammate's send of this reply until each one has it. Rob's own sends are exempt."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 7:00 AM ET · email"
}
],
"c":"rp-tag rp-tag-out",
"fp":"2bc4b430"
},
{
"r":[
{
"s":"The package's note of it: ZZ_went_out_what"
}
],
"c":"rp-foot",
"fp":"914c9c1d"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_hdr_subject",
"c":"rp-subj",
"fp":"2ddbffb7"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZI"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_inb_from"
}
],
"c":"rp-from",
"fp":"f9fbc4b6"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_to@x.example",
"c":"rp-v",
"fp":"8a3a7eeb"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_inb_cc@x.example",
"c":"rp-v",
"fp":"2e02030c"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"Thu Nov 5, 10:00 AM ET · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi team, ZZ_inbound_email_words, is it live? And Saturday?"
}
],
"c":"rp-body rp-mail-body",
"fp":"3048517f"
}
]
},
{
"r":[
{
"s":"Quoted history below this point was removed: it starts \"On Mon Nov 2 2026 Rob wrote: > old stuff ZZ_quoted_history\". Source: doc dddddddd."
}
],
"c":"rp-foot",
"fp":"caa98759"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-call",
"k":[
{
"c":"rp-call-head",
"k":[
{
"r":[
{
"s":"📞",
"c":"rp-icon"
}
]
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"ZZ_call_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:00 AM ET · call · transcript · doc "
},
{
"s":"dddddddd",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
}
]
},
{
"r":[
{
"s":"Their words, an excerpt the package stored; the whole document is doc dddddddd:"
}
],
"c":"rp-foot",
"fp":"58d9ba54"
},
{
"c":"rp-turn rp-turn-q",
"k":[
{
"r":[
{
"s":"Dana"
}
],
"c":"rp-turn-who rp-them"
},
{
"r":[
{
"s":"ZZ_call_excerpt"
}
],
"c":"rp-turn-text",
"fp":"2d51b9c4"
}
]
},
{
"btn":"Read the whole transcript ↗",
"ask":"Show me doc dddddddd from package 3f1c9a7e5b2d in full.",
"c":"rp-btn rp-btn-s"
}
]
},
{
"r":[
{
"s":"📎 ",
"c":"rp-icon"
},
{
"s":"Attachment (Thu Nov 5, 11:10 AM ET): ZZ_attach_summary · our transcription is doc dddddddd",
"c":"rp-v",
"fp":"0ec579ca"
}
],
"c":"rp-att"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"r":[
{
"s":"Dana · Thu Nov 5, 11:20 AM ET · portal"
}
],
"c":"rp-from",
"fp":"6ae8ebd1"
},
{
"r":[
{
"s":"Doc dddddddd (document) is not the message itself, and the package stored none of their words for it. Summary from the package: ZZ_nonmsg_summary"
}
],
"c":"rp-foot",
"fp":"cbd4e7e9"
},
{
"r":[
{
"s":"Earlier messages, already answered by our last reply:"
}
],
"c":"rp-foot"
},
{
"r":[
{
"s":"Sun Nov 1, 11:20 AM ET, gmail: ZZ_older_summary (doc dddddddd)"
}
],
"c":"rp-foot",
"fp":"a64faa01"
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"ZZ_reply_owed_why."
}
],
"c":"rp-foot",
"fp":"df5a8011"
},
{
"r":[
{
"s":"1. ZZ_d1_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d1_diff"
}
],
"c":"rp-foot",
"fp":"a60a702a"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d1_subject",
"c":"rp-subj",
"fp":"95cba2fa"
},
{
"s":" "
},
{
"s":"👤 ",
"c":"rp-chip rp-warn rp-icon"
},
{
"s":"needs Rob's OK",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"e1e1e1e1e1e1",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"ZD"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"zz_d1_from@massmarket.ai"
}
],
"c":"rp-from",
"fp":"e2bd06ae"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_to@x.example",
"c":"rp-v",
"fp":"b9c594e7"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai",
"c":"rp-v",
"fp":"2028ca06"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Bcc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d1_bcc@x.example",
"c":"rp-v",
"fp":"1f33a60a"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Attached",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_d1_attach.pdf",
"c":"rp-v",
"fp":"4927ecd3"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"in thread · gmail"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"Hi Dana, ZZ_d1_body yes ZZ_answer.\n\nSecond paragraph ZZ_d1_body2."
}
],
"c":"rp-body rp-mail-body",
"fp":"1d0a305c"
}
]
},
{
"r":[
{
"s":"3. ZZ_d3_title "
},
{
"s":"e3e3e3e3e3e3",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Text message · channel: highlevel_sms · location_id: ZZ_d3_location · contact_id: ZZ_d3_contact · to_phone: +15555550143 · to_name: ZZ_d3_name"
}
],
"c":"rp-foot",
"fp":"d6e38edc"
},
{
"r":[
{
"s":"The change: ZZ_d3_diff"
}
],
"c":"rp-foot",
"fp":"63472b00"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"ZZ_d3_name · +1 555-555-0143 · HighLevel contact ZZ_d3_contact"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"ZZ_d3_sms_body"
}
],
"c":"rp-bub rp-bub-out",
"fp":"6de05c72"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"r":[
{
"s":"5. ZZ_d5_title"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Already sent Thu Nov 5, 7:00 AM ET by zz_sent_by@massmarket.ai (zz_sent_ref). One go does not send it again."
}
],
"c":"rp-foot",
"fp":"a56879e3"
},
{
"c":"rp-mail",
"k":[
{
"r":[
{
"s":"ZZ_d5_subject",
"c":"rp-subj",
"fp":"fabe4bae"
},
{
"s":" "
},
{
"s":"✓ ",
"c":"rp-chip rp-ok rp-icon"
},
{
"s":"already sent",
"c":"rp-chip rp-ok"
},
{
"s":" "
},
{
"s":"e5e5e5e5e5e5",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-mail-subj"
},
{
"c":"rp-mail-from",
"k":[
{
"r":[
{
"s":"?"
}
],
"c":"rp-av"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"(sender not named)"
}
],
"c":"rp-from",
"fp":"c8148d99"
},
{
"r":[
{
"s":"To",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"zz_d5_to@x.example",
"c":"rp-v",
"fp":"8eff76f3"
}
],
"c":"rp-hdr"
},
{
"r":[
{
"s":"Cc",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"(none)",
"c":"rp-v",
"fp":"90458a20"
}
],
"c":"rp-hdr"
}
]
},
{
"r":[
{
"s":"sent Thu Nov 5, 7:00 AM ET"
}
],
"c":"rp-when"
}
]
},
{
"r":[
{
"s":"ZZ_d5_body"
}
],
"c":"rp-body rp-mail-body",
"fp":"4c8b69be"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Follow-ups, sent only if they have not replied"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"Dry run: none of these steps will send while follow-ups are in dry run. The go still schedules them, so chase by hand until follow-ups go live."
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"Counting from zz_anchor@massmarket.ai's email of Nov 3."
}
],
"c":"rp-foot",
"fp":"7fadff35"
},
{
"r":[
{
"s":"Each one goes only if nothing has come from ZZ_fu_sms_name since our reply. Any reply, booking or payment cancels the rest, and their message gets a new package with its own follow-ups."
}
],
"c":"rp-foot",
"fp":"999d540e"
},
{
"r":[
{
"s":"Goal: ZZ_goal_action. Done when: ZZ_goal_done."
}
],
"c":"rp-foot",
"fp":"98cf1afe"
},
{
"c":"rp-tl",
"k":[
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"1. Email · 2 business days after our reply (Thu 11-05 if the reply goes today) · same thread"
}
],
"c":"rp-tl-head",
"fp":"6bc61770"
},
{
"r":[
{
"s":"From: zz_fu_from@massmarket.ai · To: zz_fu_to@x.example · Cc: zz_fu_cc@x.example, support@letaidothehardwork.com, rob@massmarket.ai"
}
],
"c":"rp-foot",
"fp":"62094d70"
},
{
"r":[
{
"s":"Subject: ZZ_fu_subject"
}
],
"c":"rp-foot",
"fp":"e1630888"
},
{
"r":[
{
"s":"ZZ_fu_email_body"
}
],
"c":"rp-body rp-quote",
"fp":"9bb4ec0d"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"2. Text · 3 business days after our reply (Fri 11-06 if the reply goes today)"
}
],
"c":"rp-tl-head",
"fp":"4563e3c9"
},
{
"r":[
{
"s":"To: ZZ_fu_sms_name · HighLevel contact ZZ_fu_sms_contact · +1 555-555-0142"
}
],
"c":"rp-foot",
"fp":"5f02baa8"
},
{
"r":[
{
"s":"ZZ_fu_sms_body"
}
],
"c":"rp-bub rp-bub-out rp-inline",
"fp":"98333d92"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"3. LinkedIn voice note · 4 business days after our reply (Mon 11-09 if the reply goes today) · Rob's seat"
}
],
"c":"rp-tl-head",
"fp":"8d60b4ef"
},
{
"r":[
{
"s":"To: https://linkedin.example/zz_li"
}
],
"c":"rp-foot",
"fp":"95f5bca6"
},
{
"r":[
{
"s":"Audio: not made yet, so this step cannot send. Make it before the go."
}
],
"c":"rp-foot",
"fp":"19ae004b"
},
{
"r":[
{
"s":"ZZ_fu_voice_body"
}
],
"c":"rp-body rp-quote",
"fp":"0589618f"
}
]
}
]
},
{
"c":"rp-li",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. Call task for ZZ_assignee · 5 business days after our reply (Tue 11-10 if the reply goes today) · only if they still have not replied"
}
],
"c":"rp-tl-head",
"fp":"3c57dae0"
},
{
"r":[
{
"s":"Why a call: ZZ_fu_call_why"
}
],
"c":"rp-foot",
"fp":"f0759ed8"
},
{
"r":[
{
"s":"ZZ_fu_call_body"
}
],
"c":"rp-body rp-quote",
"fp":"66330e45"
}
]
}
]
}
]
},
{
"r":[
{
"s":"Not shown: 1 cancelled step (ZZ_cancel_reason). Cancelled steps never send."
}
],
"c":"rp-foot",
"fp":"f9d7195e"
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"2. ZZ_d2_title "
},
{
"s":"e2e2e2e2e2e2",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"The change: ZZ_d2_diff"
}
],
"c":"rp-foot",
"fp":"f43d2641"
},
{
"c":"rp-dc",
"k":[
{
"r":[
{
"s":"900000000000000099",
"c":"rp-mono"
},
{
"s":" · reply to "
},
{
"s":"900000000000000077",
"c":"rp-mono"
}
],
"c":"rp-dc-chan"
},
{
"c":"rp-dc-msg",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Jarvis "
},
{
"s":"APP",
"c":"rp-dc-bot"
},
{
"s":" "
},
{
"s":"not posted yet",
"c":"rp-dc-ts"
}
],
"c":"rp-dc-name"
},
{
"r":[
{
"s":"Update from "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000003"
},
{
"s":" ZZ_d2_body "
},
{
"s":"ZZ_d2_bold",
"c":"rp-b"
}
],
"c":"rp-body rp-dc-body",
"fp":"3eee0738"
},
{
"r":[
{
"s":"Must act: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000002"
},
{
"s":" · FYI: "
},
{
"s":"@900000…",
"c":"rp-mention",
"m":"900000000000000004"
},
{
"s":" · Owners: aaaaaaaa zz_ticket_owner@massmarket.ai"
}
],
"c":"rp-dc-meta"
}
]
}
]
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Added by the team"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"zz_contrib@massmarket.ai · Thu Nov 5, 12:00 PM ET"
}
],
"c":"rp-noteby"
},
{
"r":[
{
"s":"ZZ_contribution"
}
],
"c":"rp-body rp-quote",
"fp":"99b3bf34"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Other items"
}
],
"c":"rp-h"
},
{
"c":"rp-item",
"k":[
{
"c":"rp-item-head",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"4. ZZ_d4_title"
}
],
"c":"rp-from"
},
{
"r":[
{
"s":"HighLevel change"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"e4e4e4e4e4e4",
"c":"rp-chip rp-n rp-mono"
}
]
}
]
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: HighLevel change · location_id: ZZ_d4_location · thing: ZZ_d4_thing"
}
],
"c":"rp-foot",
"fp":"aebabfa1"
},
{
"r":[
{
"s":"The change: ZZ_d4_diff"
}
],
"c":"rp-foot",
"fp":"ff247b9f"
},
{
"r":[
{
"s":"ZZ_d4_body"
}
],
"c":"rp-body rp-pre",
"fp":"705be2cb"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"1 item(s) added by the team."
}
],
"c":"rp-find-what",
"fp":"26aef38a"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"fold them into the client reply before the go.",
"c":"rp-v",
"fp":"7707953c"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Rob: ZZ_decision."
}
],
"c":"rp-find-what",
"fp":"26b7e349"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_decision_rec.",
"c":"rp-v",
"fp":"9ab02741"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Only Rob knows: ZZ_fact."
}
],
"c":"rp-find-what",
"fp":"9b27d975"
},
{
"r":[
{
"s":"Recommend",
"c":"rp-k"
},
{
"s":" "
},
{
"s":"ZZ_fact_rec.",
"c":"rp-v",
"fp":"e621d591"
}
],
"c":"rp-rec"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Concession in draft 1 (credit, $50): \"ZZ_concession_text\"."
}
],
"c":"rp-find-what",
"fp":"336ae546"
}
]
},
{
"c":"rp-find",
"k":[
{
"r":[
{
"s":"Flag (ZZ_flagkind): ZZ_flag."
}
],
"c":"rp-find-what",
"fp":"aea551d2"
}
]
},
{
"r":[
{
"s":"2 more in the JSON read (without format=pickup)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Links"
}
],
"c":"rp-h"
},
{
"c":"rp-links",
"k":[
{
"r":[
{
"s":"ZZ_link_label: "
},
{
"s":"https://x.example/zz_link",
"href":"https://x.example/zz_link"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"ZZ_source_title: "
},
{
"s":"https://x.example/zz_source",
"href":"https://x.example/zz_source"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 1 attachment: p/zz_attach_path.pdf"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 document: "
},
{
"s":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz",
"href":"https://drive.google.com/open?id=1abcdefghijklmnopqrstuvwxyz"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 preview: "
},
{
"s":"https://x.example/zz_preview",
"href":"https://x.example/zz_preview"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 live site: "
},
{
"s":"https://x.example/zz_prod",
"href":"https://x.example/zz_prod"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 4 before: zz_before · after: zz_after"
}
],
"c":"rp-li"
},
{
"r":[
{
"s":"Draft 5 sent: zz_sent_ref"
}
],
"c":"rp-li"
}
]
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends all 4 items now and schedules 4 follow-ups. Package 3f1c9a7e5b2d."
}
],
"c":"rp-closing",
"fp":"5a1f9758"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"1 open ticket(s) have no ETA, proof or named wait"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"the last approval is stale: ZZ_stale_reason"
}
],
"c":"rp-banner rp-warn"
},
{
"r":[
{
"s":"⚠ ",
"c":"rp-icon"
},
{
"s":"needs Rob's OK: draft 1 (in Rob's session his go records it)"
}
],
"c":"rp-banner rp-warn"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"3f1c9a7e5b2d",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
}
,"linkedin check-in":{
"page":"## Sample Advisors (Taylor Sample) · reply package · Package `c4ec41a00000`\n\n### Every question answered?\nThey asked no questions (checked).\n\n## Already said\n_Sent or received before this package. Nothing here sends._\n\n### What we said before\n\n#### We sent · Mon Nov 2, 8:00 AM ET · linkedin\n> ```text\n> Test connection note: you help owners sell, and we help their companies run better first. Would be glad to connect.\n> ```\n\n### Their message\n_Nothing from them since our last reply. This package follows these two messages, oldest first:_\n\n#### They sent · Taylor Sample · Mon Nov 2, 8:02 AM ET · linkedin\n> ```text\n> Hi ; Test question: tell me more about your services .  What is your website\n> ```\n\n#### We sent · Tue Nov 3, 11:35 AM ET · linkedin\n> ```text\n> Hey Taylor, thanks for connecting. Happy to tell you more.\n>\n> Here's our website:\n>\n> https://example.com\n>\n> Test reply line three: open to a quick call to see if it fits?\n>\n> Test Seat\n> ```\n\n## Proposed\n_What the go sends or schedules. Each item says where it goes and when, or that it already went._\n\n### Client reply\n\n#### 1. LinkedIn check-in to Taylor from the test seat\n**Proposed:** goes at the go\n**Kind:** Other · **channel:** linkedin_message · **seat:** test · **seat_owner:** sender@example.com · **unipile_account_id:** test-account-0061 · **chat_id:** test-chat-0061 · **lead_id:** test-lead-0061 · hash `616161616161`\n```text\nHey Taylor, test check-in: here is the one piece I think fits you best.\n\nTest Seat\n```\n\n## Also in this package\n_What else the go does, and what to read before it._\n\n### Team post\n_No team post in this package._\n\n### Findings\n_Nothing for Rob to decide._\n\nOne go sends 1 item. Package `c4ec41a00000`.\n",
"tree":{
"v":1,
"package_id":"f6f6f6f6-0000-4000-8000-000000000061",
"project_id":"99999999-0000-4000-8000-000000000061",
"client":"Sample Advisors (Taylor Sample)",
"package_sha256":"c4ec41a000000000000000000000000000000000000000000000000000000000",
"label":"c4ec41a00000",
"blocks":9,
"signer":"Test Signer",
"can_sign":true,
"images":0,
"rendered_at":"2026-11-06T15:00:00Z",
"nodes":[
{
"c":"rp-head",
"k":[
{
"r":[
{
"s":"SA"
}
],
"c":"rp-av rp-av-client"
},
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Sample Advisors (Taylor Sample)"
}
],
"c":"rp-title"
},
{
"r":[
{
"s":"Reply package · "
},
{
"s":"c4ec41a00000",
"c":"rp-mono"
}
],
"c":"rp-sub"
}
]
},
{
"r":[
{
"s":"Amber",
"c":"rp-chip rp-warn"
},
{
"s":" "
},
{
"s":"✋ ",
"c":"rp-chip rp-n rp-icon"
},
{
"s":"picked up",
"c":"rp-chip rp-n"
}
],
"c":"rp-chips"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Every question answered?"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"They asked no questions (checked)."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-band rp-band-said",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Already said"
}
],
"c":"rp-band-h rp-band-h-said"
},
{
"r":[
{
"s":"Sent or received before this package. Nothing here sends."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"What we said before"
}
],
"c":"rp-h"
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Mon Nov 2, 8:00 AM ET · linkedin"
}
],
"c":"rp-tag rp-tag-out",
"fp":"1c54747d"
},
{
"r":[
{
"s":"Test connection note: you help owners sell, and we help their companies run better first. Would be glad to connect."
}
],
"c":"rp-body rp-quote rp-said-words",
"fp":"cb6e0fce"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Their message"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"Nothing from them since our last reply. This package follows these two messages, oldest first:"
}
],
"c":"rp-foot",
"fp":"e7d48608"
},
{
"r":[
{
"s":"They sent"
}
],
"c":"rp-tag rp-tag-in"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"Taylor Sample · linkedin"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-in",
"k":[
{
"r":[
{
"s":"Hi ; Test question: tell me more about your services .  What is your website"
}
],
"c":"rp-bub rp-bub-in",
"fp":"5e1de54f"
},
{
"r":[
{
"s":"Taylor Sample · Mon Nov 2, 8:02 AM ET"
}
],
"c":"rp-bmeta"
}
]
}
]
},
{
"c":"rp-said",
"k":[
{
"r":[
{
"s":"We sent · Tue Nov 3, 11:35 AM ET · linkedin"
}
],
"c":"rp-tag rp-tag-out",
"fp":"53f727ec"
},
{
"r":[
{
"s":"Hey Taylor, thanks for connecting. Happy to tell you more.\n\nHere's our website:\n\nhttps://example.com\n\nTest reply line three: open to a quick call to see if it fits?\n\nTest Seat"
}
],
"c":"rp-body rp-quote rp-said-words",
"fp":"bfb58332"
}
]
}
]
},
{
"c":"rp-band rp-band-proposed",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Proposed"
}
],
"c":"rp-band-h rp-band-h-proposed"
},
{
"r":[
{
"s":"What the go sends or schedules. Each item says where it goes and when, or that it already went."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Our reply to the client"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"1. LinkedIn check-in to Taylor from the test seat "
},
{
"s":"616161616161",
"c":"rp-chip rp-n rp-mono"
}
],
"c":"rp-dtitle"
},
{
"r":[
{
"s":"Proposed: goes at the go"
}
],
"c":"rp-tag rp-proposed"
},
{
"r":[
{
"s":"Kind: Other · channel: linkedin_message · seat: test · seat_owner: sender@example.com · unipile_account_id: test-account-0061 · chat_id: test-chat-0061 · lead_id: test-lead-0061"
}
],
"c":"rp-foot",
"fp":"8b3ac7fa"
},
{
"c":"rp-phone rp-sms",
"k":[
{
"r":[
{
"s":"LinkedIn · test seat"
}
],
"c":"rp-phone-head"
},
{
"c":"rp-row rp-out",
"k":[
{
"r":[
{
"s":"Hey Taylor, test check-in: here is the one piece I think fits you best.\n\nTest Seat"
}
],
"c":"rp-bub rp-bub-out",
"fp":"8f4db92a"
},
{
"r":[
{
"s":"Our reply · sends on the go"
}
],
"c":"rp-bmeta"
}
]
}
]
}
]
},
{
"c":"rp-band rp-band-also",
"k":[
{
"c":"rp-grow",
"k":[
{
"r":[
{
"s":"Also in this package"
}
],
"c":"rp-band-h rp-band-h-also"
},
{
"r":[
{
"s":"What else the go does, and what to read before it."
}
],
"c":"rp-band-sub"
}
]
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Team post"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"No team post in this package."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-sec",
"k":[
{
"r":[
{
"s":"Findings"
}
],
"c":"rp-h"
},
{
"r":[
{
"s":"Nothing for Rob to decide."
}
],
"c":"rp-foot"
}
]
},
{
"c":"rp-go",
"k":[
{
"r":[
{
"s":"One go sends 1 item. Package c4ec41a00000."
}
],
"c":"rp-closing",
"fp":"ba7cb031"
},
{
"c":"rp-actions",
"k":[
{
"sign":{
"label":"c4ec41a00000",
"signer":"Test Signer"
}
}
]
}
]
}
]
}
}
}
