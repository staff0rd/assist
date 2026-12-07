const PROFILES_INI = `[General]
StartWithLastProfile=1
Version=2

[Profile0]
Name=default-release
IsRelative=1
Path=Profiles/aaa.default-release

[Profile1]
Name=work
IsRelative=1
Path=Profiles/bbb.work

[Install2656FF1E876E9973]
Default=Profiles/bbb.work
Locked=1
`;

const INSTALLS_INI = `[2656FF1E876E9973]
Default=Profiles/bbb.work
Locked=1
`;

export const profilesFixture = {
	profiles: PROFILES_INI,
	installs: INSTALLS_INI,
};
