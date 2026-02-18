// AUTO-GENERATED - DO NOT EDIT

import 'package:axion_flutter/axion_flutter.dart';

class AxionRoutes {
  static const home = AxionRoute(
    name: 'home',
    path: '/',
    params: [],
  );

  static const profile = AxionRoute(
    name: 'profile',
    path: '/user/:id',
    params: [
      AxionParam(name: 'id', type: AxionParamType.string, optional: false),
    ],
  );

  static const settings = AxionRoute(
    name: 'settings',
    path: '/settings',
    params: [],
  );

  static const account = AxionRoute(
    name: 'account',
    path: '/settings/account',
    params: [],
  );

  static const security = AxionRoute(
    name: 'security',
    path: '/settings/security',
    params: [],
  );

  static const post = AxionRoute(
    name: 'post',
    path: '/post/:postId/comments/:commentId',
    params: [
      AxionParam(name: 'postId', type: AxionParamType.number, optional: false),
      AxionParam(name: 'commentId', type: AxionParamType.number, optional: false),
    ],
  );

}
