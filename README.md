# BreedTeck · የዘር ማሻሻያ መሣሪያ

**Free breeding and genetics models for livestock and crops: from a farmer's question to a researcher's analysis.**

▶ **Open the app:** https://muler-21.github.io/BreedTeck/

Everything runs in your browser. There is nothing to install, no sign-up, and your data never leave your computer.

## Two modes

### Farmer and extension (English and Amharic)
- **How fast can I improve?** Response to selection for dairy and beef cattle, sheep, goats, chickens and crops: gain per year and after 10 years, from the share of males and females kept, heritability and generation interval.
- **Crossbreeding planner:** breed composition, hybrid vigour kept and expected performance for any sire × dam combination, compared with F1, backcrosses, F2, rotations and synthetics.
- **Inbreeding check:** risk of mating relatives, effective population size, new inbreeding per generation and how many breeding males are needed.

### Researcher
- **Field trial (RCBD):** analysis of variance, variance components, GCV, PCV, broad-sense heritability, genetic advance (as % of mean) with standard class limits, genotype means with LSD, genotypic and phenotypic correlations, path analysis and the Smith–Hazel selection index.
- **Multi-environment trials (G×E):** combined ANOVA with AMMI partition, Eberhart & Russell regression (b, S²d), Wricke's ecovalence, AMMI stability value (ASV), yield stability index (YSI), the GGE "which-won-where" biplot and the AMMI1 biplot.
- **Breeding values (BLUP):** single-trait animal model with any fixed effects, A⁻¹ with inbreeding, exact reliabilities for small data, genetic trend; pedigree inbreeding on its own.
- **Genomics:** genomic relationship matrix (VanRaden method 1) with SNP quality control, closely related or duplicate samples, population-structure PCA, and GBLUP genomic breeding values.

Every table downloads as CSV (opens in Excel) and every figure as PNG, JPG or PDF at 3200 px width. Each module has an example dataset.

## Validation
The calculations were checked against independent results:
- the animal model reproduces Mrode (2014), *Linear Models for the Prediction of Animal Breeding Values*, Example 3.1, including reliabilities;
- inbreeding and A⁻¹ match the tabular method; ANOVA, heritability, genetic advance, genotypic correlations, Eberhart–Russell, Wricke, AMMI, the G matrix and GBLUP match NumPy/SciPy to numerical precision.

## Methods and references
Falconer & Mackay (1996); Rendel & Robertson (1950); Dickerson (1969); FAO (2010); Burton & DeVane (1953); Johnson, Robinson & Comstock (1955); Robinson et al. (1949); Sivasubramanian & Menon (1973); Dewey & Lu (1959); Smith (1936); Hazel (1943); Finlay & Wilkinson (1963); Eberhart & Russell (1966); Wricke (1962); Gauch (1992); Purchase, Hatting & van Deventer (2000); Farshadfar (2008); Yan et al. (2000); Henderson (1975, 1976); Quaas (1976); Meuwissen & Luo (1992); Mrode (2014); VanRaden (2008). Full formulas are in the app under **Researcher → Methods**.

## How to cite
Bitew, M. K. (2026). *BreedTeck: breeding and genetics models for livestock and crops* (Version 1.0.0) [Computer software]. https://github.com/Muler-21/BreedTeck

GitHub's **"Cite this repository"** button gives APA and BibTeX from `CITATION.cff`.

## Author
Mulusew Kassa Bitew, Postdoctoral Research Fellow, University of Molise, Italy · Department of Plant Science, College of Agriculture and Natural Resources, Debre Markos University, Ethiopia
ORCID [0000-0001-6223-0037](https://orcid.org/0000-0001-6223-0037) · GitHub [@Muler-21](https://github.com/Muler-21) · Website [muler-21.github.io](https://muler-21.github.io)
Other apps: [Research Integrity Compass](https://github.com/Muler-21/Research-Integrity-Compass-) · [Sebel Hakim](https://github.com/Muler-21/sebel-hakim) · [Genna Clash](https://github.com/Muler-21/genna-clash) · [AMBKidsJoy](https://github.com/Muler-21/AMBKidsJoy)
© 2026 Mulusew Kassa Bitew. See [Licence](#licence).

AI assistance: the code was written with the help of Claude (Anthropic) under the author's direction and checked against the validation results above.

## Licence
MIT. See [LICENSE](LICENSE). Results are estimates from statistical models; check them against local trials and expert advice before major decisions.
