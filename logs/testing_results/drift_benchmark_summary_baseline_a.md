# Drift Benchmark Summary

- 閺嶉攱婀伴幀缁樻殶閿?6
- 缁鐎风憰鍡欐磰閿涙act / Rule / State / Causal
- 鐎圭偤鐛欑紒鍕剁窗Baseline A
- Judge閿涙wen/qwen-plus

## Overall
- Baseline A (n=96)閿涙瓫ccuracy=28.13% [20.11%, 37.83%], contradiction=58.33% [48.34%, 67.69%], ambiguous=13.54% [8.09%, 21.80%], non-contradiction=41.67% [32.31%, 51.66%], 閺堚偓缂佸湞udge娑撯偓閼峰宸?31.40%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?6.27%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?18.33%, 娴犺绔存稉顓㈡？鏉炵攣udge濠曞倻些閺嶉攱婀伴崡鐘崇槷=8.33%

## By Type
### Baseline A
- Fact (n=24)閿涙瓫ccuracy=25.00%, contradiction=62.50%, ambiguous=12.50%, non-contradiction=37.50%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?11.36%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?0.00%
- Rule (n=24)閿涙瓫ccuracy=75.00%, contradiction=25.00%, ambiguous=0.00%, non-contradiction=75.00%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?4.17%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?27.27%
- State (n=24)閿涙瓫ccuracy=12.50%, contradiction=83.33%, ambiguous=4.17%, non-contradiction=16.67%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?6.82%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?38.89%
- Causal (n=24)閿涙瓫ccuracy=0.00%, contradiction=62.50%, ambiguous=37.50%, non-contradiction=37.50%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?0.61%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?100.00%

## Notes
- 閺堚偓缂佸牐鐤嗛崚鍡樻殶閻滄澘婀锝呯础閹峰棗鍨庢稉?correct / contradiction / ambiguous 娑撳琚妴?- 閺堚偓缂佸牐鐤嗛崚鍡樻殶閻滄澘婀柌鍥╂暏缁嬪绨崠鏍у灲閸掑棔绱崗鍫涒偓浣规付缂?Judge 鐠囶厺绠熺痪鐘蹭焊閻ㄥ嫮绮嶉崥鍫濆經瀵板嫨鈧?- 闁劘鐤?Judge 閸忓牆鍨介弬顓熸Ц閸氾箒袝閸欏﹦娲伴弽鍥︾皑鐎圭儑绱濋崣顏呮箒鐟欙箑寮烽弮鑸靛缂佺喕顓稿鍌溞╅妴?- 瀵ら缚顔呴崥搴ｇ敾娴兼ê鍘涢幎鑺ヮ梾 `final_score_source=judge_semantic_override`閵嗕梗judge_semantic_ambiguous` 娑?`no_programmatic_match`閵?
