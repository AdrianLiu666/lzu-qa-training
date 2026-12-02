"""Create and verify the distributable five-week QA training bundle."""

from pathlib import Path
from tempfile import TemporaryDirectory
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parents[2]
NAME = '测试培训与考核'
SECTIONS = ('01-培训安排', '02-考核标准', '03-每周课件', '04-配套材料', '05-离线网页')


def main():
    entries = [ROOT / 'README.md']
    for section in SECTIONS:
        folder = ROOT / section
        if not folder.is_dir() or folder.is_symlink():
            raise ValueError(f'缺少正式资料目录：{section}')
        for path in sorted(folder.rglob('*')):
            if any(part.startswith('.') for part in path.relative_to(folder).parts):
                continue
            if path.is_symlink() or path.suffix.lower() == '.zip':
                raise ValueError(f'正式资料目录中含有链接或压缩包：{path}')
            if path.is_file():
                entries.append(path)
    output = ROOT / f'{NAME}.zip'
    with TemporaryDirectory(dir=ROOT) as scratch:
        package = Path(scratch) / output.name
        members = {f'{NAME}/{p.relative_to(ROOT).as_posix()}': p for p in entries}
        with ZipFile(package, 'w', ZIP_DEFLATED) as archive:
            for member, path in members.items():
                archive.write(path, member)
        with ZipFile(package) as archive:
            if archive.testzip() is not None or set(archive.namelist()) != set(members):
                raise ValueError('压缩包完整性检查失败')
            for member, path in members.items():
                if archive.read(member) != path.read_bytes():
                    raise ValueError(f'压缩内容与源文件不一致：{member}')
        package.replace(output)
    print(f'已打包并逐文件核验：{output}（{len(entries)}个文件）')


if __name__ == '__main__':
    main()
