# Africa Check: Nigerian health myths dataset (MythFix)

Source series: **"Monitoring health misinformation in Nigeria: A collection of potentially harmful claims"**, quarterly reports by researchers from the Department of Mass Communication, University of Lagos, led by Dr Theresa Amobi. Published by Africa Check and funded by the Bill & Melinda Gates Foundation. Licence: CC BY-SA 4.0, as printed on each cover. Index page: https://africacheck.org/what-we-do/fact-checking-research

| # | Period (from the PDF cover) | Published | Pages | Claims | With local names | PDF |
|---|---|---|---|---|---|---|
| 1 | Oct–Dec 2019 | January 2020 | 19 | 56 | 12 | http://www.africacheck.org/sites/default/files/media/documents/2020-11/Africa-Check-Health-Misinformation-in-Nigeria_Quarterly-report-1_January-2020.pdf |
| 2 | **Jan–Apr 2020** (not Feb–Apr) | May 2020 | 23 | 57 | 11 | http://www.africacheck.org/sites/default/files/media/documents/2020-11/Africa-Check-Health-Misinformation-in-Nigeria_Quarterly-report-2_May-2020.pdf |
| 3 | May–Jul 2020 | August 2020 | 19 | 39 | 13 | https://africacheck.org/sites/default/files/media/documents/2021-01/Africa%20Check%20Health%20Misinformation%20in%20Nigeria_Quarterly%20report%203_August%202020.pdf |
| 4 | Aug–Dec 2020 (cover title) | December 2020 | 16 | 30 | 10 | https://africacheck.org/sites/default/files/media/documents/2021-01/Africa%20Check%20Health%20Misinformation%20in%20Nigeria_Quarterly%20report%204_December%202020.pdf |
| | | | | **182** | **46** | |

Period notes: Report 4's title says August to December 2020. Its cover text still says "May to July 2020", which looks like copy-paste from report 3, and its introduction says "July to December 2020". We use the title.

## Files
- `africa_check_nigeria_health_myths.json`: one object per claim. `local_names` is a list of `{name, language, refers_to?}`.
- `africa_check_nigeria_health_myths.csv`: the same data. `local_names` is flattened as `Name (Language, refers_to)` joined with `; `.
- `build_africacheck.py`: the script that builds both files. Edit the records there and re-run it.

## Fields
id, report_number, report_period, report_published, section (as headed in the report), subsection (platform within social media), claim (short plain English), remedy_products, local_names, scientific_name (as printed, including the report's own misspellings, which are marked "as spelled"), condition, origin_platform, motivation, potential_harm (condensed from the report), page, page_confidence, notes, source_pdf_url.

## Method and caveats
- Africa Check sits behind Cloudflare, so direct `curl` downloads failed twice and returned challenge HTML pages. The text and tables were taken from each live PDF with a PDF-to-markdown fetch instead. The original PDFs are not stored here.
- **Page numbers:** that extraction marks only some pages. `page_confidence = marked` means the claim sits under an explicit page marker. `inferred` means the page was worked out from the page breaks around it, such as table rows continued on the next page or image breaks. Most inferred pages should be right, but check them against the PDF before you cite a page number in public. A range like `6-7` means the table row runs across two pages.
- Local names are recorded **only** where the report gives them, with the language label exactly as printed. That includes "Ibo" vs "Igbo", "Bini", "Efik", "Edo", and "Cameroon" for Kaso. Where the report gives a name with no language, the label is "not stated" (for example Dogonyaro, Ewe Oruwo and Egbo Egbesi in report 2). No names were added from outside the reports.
- Splits: report 3 has one community-beliefs row that lists three Yoruba taboos (sun and pregnancy, broom and impotence, coconut water and "dullness"). It is split into 3 claims. Report 3's Facebook wormwood row also includes a separate eucalyptus/Aboniki lung-cleaning claim, which is split into its own claim. All other table rows map to exactly one claim.
- A few rows are not remedy myths. They are unsourced statistics or rumours that the report flags as needing verification: TVC conjoined-twins figures, suicide stats, cancer death stats, COVID location rumours, and the Lassa fever and rat-eating advice. The `notes` field says so. Filter these out if MythFix only wants cure/prevention myths.
- The reports describe these as "potentially false and harmful" claims. "Potential harm" is the researchers' assessment, not a clinical verdict.
