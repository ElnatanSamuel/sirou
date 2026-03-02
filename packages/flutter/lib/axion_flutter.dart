library sirou_flutter;

import 'package:flutter/widgets.dart';

/// Param type enum to match Core
enum SirouParamType {
  string,
  number,
  boolean,
  date,
}

/// Metadata for a route parameter
class SirouParam {
  final String name;
  final SirouParamType type;
  final bool optional;

  const SirouParam({
    required this.name,
    required this.type,
    this.optional = false,
  });
}

/// Base class for a Route definition
class SirouRoute {
  final String name;
  final String path;
  final List<SirouParam> params;

  const SirouRoute({
    required this.name,
    required this.path,
    this.params = const [],
  });

  /// Build a path by replacing params
  String buildPath([Map<String, dynamic>? values]) {
    var result = path;
    if (values != null) {
      values.forEach((key, value) {
        result = result.replaceAll(':$key', value.toString());
      });
    }
    return result;
  }
}

/// Router delegate wrapper (Simplified for Phase 6)
/// In a real app, this would integrate with RouterDelegate
class SirouRouter {
  final NavigatorState _navigator;

  SirouRouter(this._navigator);

  Future<void> go(SirouRoute route, {Map<String, dynamic>? params}) {
    final path = route.buildPath(params);
    return _navigator.pushNamed(path);
  }

  Future<void> replace(SirouRoute route, {Map<String, dynamic>? params}) {
    final path = route.buildPath(params);
    return _navigator.pushReplacementNamed(path);
  }
  
  void back() {
    _navigator.pop();
  }
}
