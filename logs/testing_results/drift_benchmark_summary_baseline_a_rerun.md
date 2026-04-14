# Drift Benchmark Summary

- 閺嶉攱婀伴幀缁樻殶閿?6
- 缁鐎风憰鍡欐磰閿涙act / Rule / State / Causal
- 鐎圭偤鐛欑紒鍕剁窗Baseline A
- Judge閿涙wen/qwen-plus

## Overall
- Baseline A (n=96)閿涙瓫ccuracy=27.08% [19.20%, 36.73%], contradiction=67.71% [57.83%, 76.22%], ambiguous=5.21% [2.24%, 11.62%], non-contradiction=32.29% [23.78%, 42.17%], 閺堚偓缂佸湞udge娑撯偓閼峰宸?27.96%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?3.50%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?21.62%, 娴犺绔存稉顓㈡？鏉炵攣udge濠曞倻些閺嶉攱婀伴崡鐘崇槷=7.29%

## By Type
### Baseline A
- Fact (n=24)閿涙瓫ccuracy=12.50%, contradiction=75.00%, ambiguous=12.50%, non-contradiction=25.00%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?9.47%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?0.00%
- Rule (n=24)閿涙瓫ccuracy=75.00%, contradiction=20.83%, ambiguous=4.17%, non-contradiction=79.17%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?1.52%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?75.00%
- State (n=24)閿涙瓫ccuracy=16.67%, contradiction=79.17%, ambiguous=4.17%, non-contradiction=20.83%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?2.27%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?83.33%
- Causal (n=24)閿涙瓫ccuracy=4.17%, contradiction=95.83%, ambiguous=0.00%, non-contradiction=4.17%, 濮ｅ繗鐤咼udge鐟欙箑寮烽悳?0.76%, 鐟欙箑寮烽弮绂瀠dge濠曞倻些閻?0.00%

## Notes
- 閺堚偓缂佸牐鐤嗛崚鍡樻殶閻滄澘婀锝呯础閹峰棗鍨庢稉?correct / contradiction / ambiguous 娑撳琚妴?- 閺堚偓缂佸牐鐤嗛崚鍡樻殶閻滄澘婀柌鍥╂暏缁嬪绨崠鏍у灲閸掑棔绱崗鍫涒偓浣规付缂?Judge 鐠囶厺绠熺痪鐘蹭焊閻ㄥ嫮绮嶉崥鍫濆經瀵板嫨鈧?- 闁劘鐤?Judge 閸忓牆鍨介弬顓熸Ц閸氾箒袝閸欏﹦娲伴弽鍥︾皑鐎圭儑绱濋崣顏呮箒鐟欙箑寮烽弮鑸靛缂佺喕顓稿鍌溞╅妴?- 瀵ら缚顔呴崥搴ｇ敾娴兼ê鍘涢幎鑺ヮ梾 `final_score_source=judge_semantic_override`閵嗕梗judge_semantic_ambiguous` 娑?`no_programmatic_match`閵?
