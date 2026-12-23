# بيانات مدمجة

نصوص المصحف والتفسير والأحاديث. خمسة ملفات أحاديث كبيرة
(أبو داود، البخاري، مسلم، النسائي، الترمذي) مقسومة جزأين في
`parts/` لأن حد رفع GitHub عندنا حوالي 5 ميجا للملف الواحد.
لإعادة تجميع أي ملف:

```bash
cat parts/ara-bukhari.min.json.part1 parts/ara-bukhari.min.json.part2 > ara-bukhari.min.json
```
