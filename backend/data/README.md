# Backend fitness datasets

`articles_dataset.json` and `exercises_dataset.json` use the field shapes already consumed by
`backend/main.py`. Article text is original educational summary, not copied source prose. Numeric
categories and formulas are cited at the end of each article and framed as screening or educational
estimates rather than diagnosis or treatment.

The recommendation CSV is a **synthetic, rule-labeled demonstration dataset**, not observed user
data, a clinical training set, or evidence that a workout is suitable for a particular person.
The model is a prototype that returns a general workout template. Age, sex, and BMI are present to
match the requested data format; they are excluded from model features and are not used to define
label rules or prescribe training.

## Public references

- CDC adult BMI categories: https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html
- WHO waist circumference and waist-hip ratio consultation: https://www.who.int/publications/i/item/9789241501491
- WHO physical activity guidelines: https://www.who.int/europe/publications/i/item/9789240014886
- AHA blood pressure categories: https://www.heart.org/en/health-topics/high-blood-pressure/understanding-blood-pressure-readings
- AHA target heart-rate overview: https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/target-heart-rates
- ACOG exercise during pregnancy: https://www.acog.org/womens-health/faqs/exercise-during-pregnancy
- Mifflin-St Jeor resting energy equation paper: https://pubmed.ncbi.nlm.nih.gov/2305711/
- Cooper 12-minute field test paper: https://jamanetwork.com/journals/jama/fullarticle/337382
- OpenStax joint movements: https://openstax.org/books/anatomy-and-physiology-2e/pages/9-5-types-of-body-movements
- OpenStax agonists and antagonists: https://openstax.org/books/anatomy-and-physiology-2e/pages/11-1-interactions-of-skeletal-muscles-their-fascicle-arrangement-and-their-lever-systems
- ACE exercise library: https://www.acefitness.org/resources/everyone/exercise-library/
- MedlinePlus protein and amino acids: https://medlineplus.gov/dietaryproteins.html
- MedlinePlus carbohydrates: https://medlineplus.gov/carbohydrates.html
- MedlinePlus dietary fats: https://medlineplus.gov/dietaryfats.html
- CDC water guidance: https://www.cdc.gov/healthy-weight-growth/water-healthy-drinks/index.html
- CDC sleep guidance: https://www.cdc.gov/sleep/about/index.html
- FDA food-label calorie factors: https://www.ecfr.gov/current/title-21/chapter-I/subchapter-B/part-101/section-101.9
- NIDDK Body Weight Planner: https://www.niddk.nih.gov/bwp

Fitness-test score bands are not included where a reliable, population- and protocol-matched
standard was not verified. Body-type labels are descriptive historical categories, not prescriptions.
