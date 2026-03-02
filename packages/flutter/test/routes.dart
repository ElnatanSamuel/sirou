// AUTO-GENERATED - DO NOT EDIT

import 'package:sirou_flutter/sirou_flutter.dart';

class SirouRoutes {
  static const home = SirouRoute(
    name: 'home',
    path: '/',
    params: [],
  );

  static const profile = SirouRoute(
    name: 'profile',
    path: '/user/:id',
    params: [
      SirouParam(name: 'id', type: SirouParamType.string, optional: false),
    ],
  );

  static const settings = SirouRoute(
    name: 'settings',
    path: '/settings',
    params: [],
  );

  static const account = SirouRoute(
    name: 'account',
    path: '/settings/account',
    params: [],
  );

  static const security = SirouRoute(
    name: 'security',
    path: '/settings/security',
    params: [],
  );

  static const post = SirouRoute(
    name: 'post',
    path: '/post/:postId/comments/:commentId',
    params: [
      SirouParam(name: 'postId', type: SirouParamType.number, optional: false),
      SirouParam(name: 'commentId', type: SirouParamType.number, optional: false),
    ],
  );

}
