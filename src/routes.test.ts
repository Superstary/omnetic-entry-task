import {editTaskPath, taskDetailPath} from './routes';

test('task paths fill in the task key', () => {
  expect(taskDetailPath('ZEN00001')).toBe('/tasks/ZEN00001');
  expect(editTaskPath('ZEN00001')).toBe('/tasks/ZEN00001/edit');
});
