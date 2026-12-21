import { describe, it } from 'mocha';
import * as assert from 'assert/strict';
import * as fs from 'fs/promises';
import * as os from 'os';
import * as path from 'path';
import { MavenBuildSupport } from '../../../buildSupport/MavenBuildSupport';
import { GradleBuildSupport } from '../../../buildSupport/GradleBuildSupport';

describe('Unix build wrappers', () => {
  if (process.platform === 'win32') {
    return;
  }

  for (const support of [new MavenBuildSupport(), new GradleBuildSupport()]) {
    for (const executable of [false, true]) {
      it(`selects the correct command for ${support.getWrapper()} with executable=${executable}`, async () => {
        const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'quarkus-'));
        try {
          const wrapper = path.join(folder, support.getWrapper());
          const buildFilePath = path.join(folder, support.getBuildFile());
          await fs.writeFile(buildFilePath, '');
          await fs.writeFile(wrapper, '');
          await fs.chmod(wrapper, executable ? 0o755 : 0o644);

          const result = await support.getQuarkusAddExtensionsCommand(folder, ['quarkus-rest'], { buildFilePath });
          const expected = executable ? `./${support.getWrapper()}` : support.getDefaultExecutable();
          assert.equal(result.command.split(' ')[0], expected);
          assert.equal(result.cwd, executable ? wrapper : undefined);
        } finally {
          await fs.rm(folder, { recursive: true, force: true });
        }
      });
    }
  }
});
