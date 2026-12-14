const test = require('node:test');
const assert = require('node:assert/strict');
const model = require('../dark-horse/model.js');

function demo() {
  const state = model.seed();
  let next = 0;
  const as = (actor, action, input = {}) => model.apply(state, actor, action, input, () => 'new-' + ++next);
  return {state, as};
}
const proposal = {time:'Saturday at 10', place:'At the common room', scope:'I will bring a level and help mount one shelf.'};
const request = {title:'Fit a small shelf', category:'Home repairs', description:'I have the brackets.', availability:'Saturday or Sunday', setting:'Inside my home'};

test('verification gates discovery and participation, including direct links across associations', () => {
  const {state,as} = demo();
  assert.deepEqual(model.board(state,'liv'), []);
  assert.throws(() => as('liv','request',request));
  assert.throws(() => as('liv','verify',{code:'SKIBHUS-DEMO'}));
  as('liv','verify',{code:'dalum-demo'});
  assert.ok(model.board(state,'liv').some(t => t.id === 'rail'));
  assert.ok(model.board(state,'jonas').every(t => t.area === 'Skibhus'));
  assert.throws(() => as('jonas','offer',{taskId:'rail',...proposal}));
  as('liv','profile',{skills:'Painting', experience:'Two seasons', equipment:'Brushes', availability:'Weekends'});
  assert.equal(model.findResident(state,'liv').availability,'Weekends');
});

test('two residents coordinate a request privately, agree a plan and independently confirm completion', () => {
  const {state,as} = demo();
  const taskId = as('clara','request',request);
  const item = model.board(state,'mikkel').find(t => t.id === taskId);
  assert.throws(() => as('clara','offer',{taskId,...proposal}));
  as('mikkel','offer',{taskId,...proposal});
  as('anna','offer',{taskId,...proposal});
  const [first,other] = item.offers;
  const selected = {taskId,offerId:first.id};
  assert.equal(model.threads(item,'sofie').length,0);
  assert.throws(() => as('anna','message',{...selected,message:'Unrelated'}));
  assert.throws(() => as('mikkel','offer',{taskId,...proposal}));
  assert.throws(() => as('mikkel','confirm',selected));
  as('clara','message',{...selected,message:'Could we do 11 instead?'});
  as('mikkel','message',{...selected,message:'Yes, I can come then.'});
  as('mikkel','revise',{...selected,...proposal,time:'Saturday at 11'});
  assert.equal(first.messages.length,2);
  assert.equal(first.time,'Saturday at 11');
  assert.throws(() => as('mikkel','accept',selected));
  as('clara','accept',selected);
  assert.equal(other.status,'closed');
  assert.throws(() => as('clara','accept',{taskId,offerId:other.id}));
  assert.throws(() => as('anna','confirm',selected));
  as('clara','confirm',selected); as('clara','confirm',selected);
  assert.equal(model.status(item),'Awaiting confirmation');
  as('mikkel','confirm',selected);
  assert.equal(model.status(item),'Completed');
  assert.deepEqual(item.confirmed,['clara','mikkel']);
  assert.throws(() => as('mikkel','message',{...selected,message:'Finished'}));
});

test('a declined offer leaves the task open and another neighbour can offer', () => {
  const {state,as} = demo();
  as('clara','decline',{taskId:'shelf',offerId:'mikkel-shelf'});
  as('anna','offer',{taskId:'shelf',...proposal});
  const item = state.tasks.find(t => t.id === 'shelf');
  assert.equal(model.status(item),'Open');
  assert.equal(model.threads(item,'mikkel')[0].status,'declined');
  assert.equal(model.threads(item,'anna').length,1);
});
