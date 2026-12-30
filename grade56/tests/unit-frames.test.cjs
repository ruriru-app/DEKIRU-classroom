const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function render(unit,book='nh5',tab=''){
 const app={innerHTML:'',insertAdjacentHTML(position,html){this.innerHTML+=html;},addEventListener(){},querySelectorAll:()=>[],querySelector:()=>({textContent:''})};
 const context={window:{DEKIRU_DATA:{cards:[],categoryLabels:{directions:'道案内',positions:'位置',town:'町',impressions:'感想・様子',animals:'動物'}},NheMigration:{isComplete:()=>true},NheSavedSets:{mount(){}},NhePractice:{mount:()=>({refresh(){}})},addEventListener(){},scrollTo(){}},document:{getElementById:()=>app},location:{hash:'#/unit/'+book+'/'+unit+'/'+tab},localStorage:{getItem:()=>null},sessionStorage:{getItem:()=>null},navigator:{}};
 vm.createContext(context);
 vm.runInContext(fs.readFileSync(require.resolve('../unit-config.js'),'utf8'),context);
 vm.runInContext(fs.readFileSync(require.resolve('../app.js'),'utf8'),context);
 return {html:app.innerHTML,units:context.window.NheUnits};
}
test('all Units render four linked folder tabs, the word picker and the grade island',()=>{
 for(const book of ['nh5','nh6']){
  for(let unit=1;unit<=8;unit++){
   const {html}=render(unit,book);
   assert.ok(html.includes('nhe-sidebar'));
   assert.ok(html.includes('#'+(book==='nh5'?'５年生':'６年生')));
   for(const [id,label] of [['words','Words'],['phrases','Phrases'],['sentences','Make Sentences'],['activities','Activities']]){
    assert.match(html,new RegExp('aria-controls="unit-'+id+'" aria-selected="'+(id==='words')+'"\\s+tabindex="[^"]+">'+label+'</button>'));
    assert.ok(html.includes('id="unit-'+id+'" aria-labelledby="tab-'+id+'"'));
   }
  }
 }
});
test('a direct link restores the requested tab',()=>{
 const {html}=render(8,'nh5','phrases');
 assert.ok(html.includes('aria-controls="unit-phrases" aria-selected="true"'));
});
test('Unit 6 retains its existing restaurant activity inside the new frame',()=>{
 const {html}=render(6);
 assert.ok(html.includes('RuRiRu RESTAURANT'));
 assert.ok(html.includes('../games/ruriru-restaurant.html'));
 assert.ok(html.includes('id="unit-activities"'));
 assert.ok(html.indexOf('RuRiRu RESTAURANT')>html.indexOf('id="unit-activities"'));
});
test('restaurant tile offers both speaking-test PDFs only in grade 5 Unit 6',()=>{
 const {html}=render(6);
 assert.ok(html.includes('テスト用カードダウンロード'));
 for(const name of ['restaurant-test-cards-9up.pdf','restaurant-test-cards-12up.pdf']){
  assert.ok(html.includes('downloads/'+name));
  assert.equal(fs.readFileSync(__dirname+'/../downloads/'+name).subarray(0,5).toString(),'%PDF-');
 }
 assert.ok(!render(5).html.includes('restaurant-test-cards'));
});
test('Unit 5 retains its vocabulary configuration and town activities',()=>{
 const {html,units}=render(5);
 assert.deepEqual(Array.from(units.get('nh5',5).main),['directions','positions','town','impressions']);
 assert.deepEqual(Array.from(units.get('nh5',5).sub),['animals','nature']);
 assert.ok(html.includes('ruriru-town.html'));assert.ok(html.includes('ruriru-town-level3.html'));
});
